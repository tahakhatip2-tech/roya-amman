"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getAuthContext } from "@/lib/auth/context";
import { isMissingRelation } from "@/lib/supabase/errors";
import { commentSchema, type NewsComment } from "./domain";
import { createPublicNewsClient } from "./data";

const postIdSchema = z.object({ postId: z.string().min(1) });

function revalidatePost(postId: string) {
  revalidatePath("/news");
  revalidatePath(`/news/${postId}`);
}

export async function togglePostLike(input: unknown) {
  const data = postIdSchema.parse(input);
  const { supabase, user } = await getAuthContext();

  const { data: existing, error: fetchError } = await supabase
    .from("news_likes")
    .select("post_id")
    .eq("post_id", data.postId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchError) {
    if (isMissingRelation(fetchError)) {
      return { liked: true, sampleMode: true };
    }
    throw new Error(fetchError.message);
  }

  if (existing) {
    const { error } = await supabase
      .from("news_likes")
      .delete()
      .eq("post_id", data.postId)
      .eq("user_id", user.id);

    if (error) throw new Error(error.message);
    revalidatePost(data.postId);
    return { liked: false, sampleMode: false };
  }

  const { error } = await supabase
    .from("news_likes")
    .insert({ post_id: data.postId, user_id: user.id });

  if (error) throw new Error(error.message);

  revalidatePost(data.postId);
  return { liked: true, sampleMode: false };
}

export async function addNewsComment(input: unknown) {
  const data = commentSchema.parse(input);
  const { supabase, user } = await getAuthContext();

  const authorName =
    (user.user_metadata?.["display_name"] as string | undefined) ||
    user.email?.split("@")[0] ||
    "مستخدم رؤية عمان";

  const { data: inserted, error } = await supabase
    .from("news_comments")
    .insert({
      post_id: data.postId,
      user_id: user.id,
      parent_id: data.parentId ?? null,
      body: data.body,
      author_name: authorName,
    })
    .select("*")
    .single();

  if (error) {
    if (isMissingRelation(error)) {
      return {
        comment: {
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          post_id: data.postId,
          user_id: user.id,
          author_name: authorName,
          parent_id: data.parentId ?? null,
          body: data.body,
        } satisfies NewsComment,
        sampleMode: true,
      };
    }
    throw new Error(error.message);
  }

  revalidatePost(data.postId);
  return { comment: inserted as NewsComment, sampleMode: false };
}

export async function deleteNewsComment(input: unknown) {
  const data = z.object({ commentId: z.string().min(1) }).parse(input);
  const { supabase, user } = await getAuthContext();

  const { data: comment } = await supabase
    .from("news_comments")
    .select("post_id")
    .eq("id", data.commentId)
    .maybeSingle();

  const { error } = await supabase
    .from("news_comments")
    .delete()
    .eq("id", data.commentId)
    .eq("user_id", user.id);

  if (error && !isMissingRelation(error)) {
    throw new Error(error.message);
  }

  if (comment?.post_id) {
    revalidatePost(comment.post_id);
  } else {
    revalidatePath("/news");
  }

  return { success: true };
}

export async function recordPostShare(input: unknown) {
  const data = postIdSchema.parse(input);
  const db = createPublicNewsClient();

  const { error } = await db.rpc("increment_news_share", {
    target_post_id: data.postId,
  });

  if (error && !isMissingRelation(error)) {
    throw new Error(error.message);
  }

  revalidatePost(data.postId);
  return { success: true };
}
