import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { getSupabaseServerEnv } from "@/lib/supabase/env";
import { isMissingRelation } from "@/lib/supabase/errors";
import { createSupabaseFetch } from "@/lib/supabase/fetch";
import { SAMPLE_COMMENTS, SAMPLE_NEWS_POSTS, type NewsComment, type NewsPost } from "./domain";

export type NewsListInput = {
  category?: string;
  search?: string;
};

export type NewsListResult = {
  posts: NewsPost[];
  isSample: boolean;
};

export type NewsPostDetailResult = {
  post: NewsPost;
  comments: NewsComment[];
  isSample: boolean;
};

type NewsPostRow = Database["public"]["Tables"]["news_posts"]["Row"];
type NewsCommentRow = Database["public"]["Tables"]["news_comments"]["Row"];

export function createPublicNewsClient() {
  const { url, key } = getSupabaseServerEnv();
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: createSupabaseFetch(key) },
  });
}

function toNewsPost(row: NewsPostRow): NewsPost {
  return {
    id: row.id,
    created_at: row.created_at,
    title: row.title,
    ...(row.title_en !== null ? { title_en: row.title_en } : {}),
    slug: row.slug,
    summary: row.summary,
    ...(row.summary_en !== null ? { summary_en: row.summary_en } : {}),
    body: row.body,
    ...(row.body_en !== null ? { body_en: row.body_en } : {}),
    cover_url: row.cover_url,
    category: row.category,
    published: row.published,
    published_at: row.published_at,
    likes_count: row.likes_count,
    comments_count: row.comments_count,
    shares_count: row.shares_count,
  };
}

function toNewsComment(row: NewsCommentRow): NewsComment {
  return {
    id: row.id,
    created_at: row.created_at,
    post_id: row.post_id,
    user_id: row.user_id,
    author_name: row.author_name,
    parent_id: row.parent_id,
    body: row.body,
  };
}

export async function listNewsPosts(input?: NewsListInput): Promise<NewsListResult> {
  const db = createPublicNewsClient();
  const category = input?.category;
  const search = input?.search?.trim().toLowerCase();

  let query = db
    .from("news_posts")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false })
    .limit(30);

  if (category && category !== "الكل") {
    query = query.eq("category", category);
  }

  const { data: rows, error } = await query;

  if (!error && rows) {
    const posts = rows.map(toNewsPost);
    return {
      posts: search
        ? posts.filter(
            (post) =>
              post.title.toLowerCase().includes(search) ||
              post.summary.toLowerCase().includes(search),
          )
        : posts,
      isSample: false,
    };
  }

  if (error && !isMissingRelation(error)) {
    throw new Error(error.message);
  }

  let fallback = SAMPLE_NEWS_POSTS;
  if (category && category !== "الكل") {
    fallback = fallback.filter((post) => post.category === category);
  }
  if (search) {
    fallback = fallback.filter(
      (post) =>
        post.title.toLowerCase().includes(search) ||
        post.summary.toLowerCase().includes(search) ||
        (post.title_en?.toLowerCase().includes(search) ?? false),
    );
  }

  return { posts: fallback, isSample: true };
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getNewsPostDetail(postId: string): Promise<NewsPostDetailResult | null> {
  if (!UUID_PATTERN.test(postId)) return null;

  const db = createPublicNewsClient();

  const { data: post, error } = await db
    .from("news_posts")
    .select("*")
    .eq("id", postId)
    .eq("published", true)
    .maybeSingle();

  if (!error && post) {
    const { data: comments } = await db
      .from("news_comments")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });

    return {
      post: toNewsPost(post),
      comments: (comments ?? []).map(toNewsComment),
      isSample: false,
    };
  }

  if (error && !isMissingRelation(error)) {
    throw new Error(error.message);
  }

  const sample = SAMPLE_NEWS_POSTS.find((candidate) => candidate.id === postId) ?? null;
  if (!sample) return null;

  return {
    post: sample,
    comments: SAMPLE_COMMENTS[postId] ?? [],
    isSample: true,
  };
}
