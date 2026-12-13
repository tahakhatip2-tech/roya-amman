import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import {
  commentSchema,
  SAMPLE_COMMENTS,
  SAMPLE_NEWS_POSTS,
  type NewsComment,
  type NewsPost,
} from './domain';

function createPublicClient() {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith('sb_') && h.get('Authorization') === `Bearer ${key}`) {
          h.delete('Authorization');
        }
        h.set('apikey', key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

function isMissingRelation(err: { code?: string; message?: string } | null) {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    err.message?.includes('does not exist') ||
    err.message?.includes('Could not find the table')
  );
}

export const getNewsPosts = createServerFn({ method: 'GET' })
  .inputValidator(
    z.object({
      category: z.string().optional(),
      search: z.string().optional(),
    }).optional()
  )
  .handler(async ({ data }) => {
    const db = createPublicClient();
    const category = data?.category;
    const search = data?.search?.trim().toLowerCase();

    if (db) {
      let query = (db as any)
        .from('news_posts')
        .select('*')
        .eq('published', true)
        .order('published_at', { ascending: false })
        .limit(30);

      if (category && category !== 'الكل') {
        query = query.eq('category', category);
      }

      const { data: rows, error } = await query;
      if (!error && Array.isArray(rows)) {
        const posts = rows as NewsPost[];
        return {
          posts: search
            ? posts.filter(
                (p) =>
                  p.title.toLowerCase().includes(search) ||
                  p.summary.toLowerCase().includes(search)
              )
            : posts,
          isSample: false,
        };
      }
      if (error && !isMissingRelation(error)) {
        throw new Error(error.message);
      }
    }

    let fallback = SAMPLE_NEWS_POSTS;
    if (category && category !== 'الكل') {
      fallback = fallback.filter((p) => p.category === category);
    }
    if (search) {
      fallback = fallback.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.summary.toLowerCase().includes(search) ||
          (p.title_en?.toLowerCase().includes(search) ?? false)
      );
    }
    return { posts: fallback, isSample: true };
  });

export const getNewsPostDetail = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ postId: z.string().min(1) }))
  .handler(async ({ data }) => {
    const db = createPublicClient();

    if (db) {
      const { data: post, error } = await (db as any)
        .from('news_posts')
        .select('*')
        .eq('id', data.postId)
        .eq('published', true)
        .maybeSingle();

      if (!error && post) {
        const { data: comments } = await (db as any)
          .from('news_comments')
          .select('*')
          .eq('post_id', data.postId)
          .order('created_at', { ascending: true });

        return {
          post: post as NewsPost,
          comments: (comments ?? []) as NewsComment[],
          isSample: false,
        };
      }
      if (error && !isMissingRelation(error)) {
        throw new Error(error.message);
      }
    }

    const sample = SAMPLE_NEWS_POSTS.find((p) => p.id === data.postId) ?? null;
    if (!sample) return null;
    return {
      post: sample,
      comments: SAMPLE_COMMENTS[data.postId] ?? [],
      isSample: true,
    };
  });

export const togglePostLike = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ postId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const db = context.supabase as any;
    const { data: existing, error: fetchError } = await db
      .from('news_likes')
      .select('post_id')
      .eq('post_id', data.postId)
      .eq('user_id', context.userId)
      .maybeSingle();

    if (fetchError) {
      if (isMissingRelation(fetchError)) {
        return { liked: true, sampleMode: true };
      }
      throw new Error(fetchError.message);
    }

    if (existing) {
      const { error } = await db
        .from('news_likes')
        .delete()
        .eq('post_id', data.postId)
        .eq('user_id', context.userId);
      if (error) throw new Error(error.message);
      return { liked: false, sampleMode: false };
    }

    const { error } = await db
      .from('news_likes')
      .insert({ post_id: data.postId, user_id: context.userId });
    if (error) throw new Error(error.message);
    return { liked: true, sampleMode: false };
  });

export const addNewsComment = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(commentSchema)
  .handler(async ({ data, context }) => {
    const db = context.supabase as any;
    const { data: userRes } = await db.auth.getUser();
    const authorName =
      (userRes?.user?.user_metadata?.['display_name'] as string | undefined) ||
      userRes?.user?.email?.split('@')[0] ||
      'مستخدم رؤية عمان';

    const { data: inserted, error } = await db
      .from('news_comments')
      .insert({
        post_id: data.postId,
        user_id: context.userId,
        parent_id: data.parentId ?? null,
        body: data.body,
        author_name: authorName,
      })
      .select('*')
      .single();

    if (error) {
      if (isMissingRelation(error)) {
        return {
          comment: {
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
            post_id: data.postId,
            user_id: context.userId,
            author_name: authorName,
            parent_id: data.parentId ?? null,
            body: data.body,
          } satisfies NewsComment,
          sampleMode: true,
        };
      }
      throw new Error(error.message);
    }

    return { comment: inserted as NewsComment, sampleMode: false };
  });

export const deleteNewsComment = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ commentId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const db = context.supabase as any;
    const { error } = await db
      .from('news_comments')
      .delete()
      .eq('id', data.commentId)
      .eq('user_id', context.userId);
    if (error && !isMissingRelation(error)) {
      throw new Error(error.message);
    }
    return { success: true };
  });

export const recordPostShare = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ postId: z.string().min(1) }))
  .handler(async ({ data }) => {
    const db = createPublicClient();
    if (db) {
      await (db as any).rpc('increment_news_share', { target_post_id: data.postId });
    }
    return { success: true };
  });
