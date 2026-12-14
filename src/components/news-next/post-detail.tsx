"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Heart,
  MessageCircle,
  Send,
  Share2,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { usePlatform, useText } from "@/components/platform-next/providers";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import type { NewsComment, NewsPost } from "@/features/news/domain";
import {
  addNewsComment,
  deleteNewsComment,
  recordPostShare,
  togglePostLike,
} from "@/features/news/actions";

export function PostDetailView({
  post,
  initialComments,
}: {
  post: NewsPost;
  initialComments: NewsComment[];
}) {
  const { user, language } = usePlatform();
  const t = useText();

  const [liked, setLiked] = useState(!!post.liked_by_me);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [sharesCount, setSharesCount] = useState(post.shares_count);
  const [comments, setComments] = useState<NewsComment[]>(initialComments);
  const [commentText, setCommentText] = useState("");
  const [busyLike, setBusyLike] = useState(false);
  const [busyComment, setBusyComment] = useState(false);

  useEffect(() => {
    if (!user) {
      setLiked(false);
      return;
    }
    let active = true;
    void getBrowserSupabase()
      .from("news_likes")
      .select("post_id")
      .eq("post_id", post.id)
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setLiked(!!data);
      });
    return () => {
      active = false;
    };
  }, [user, post.id]);

  const title = language === "ar" ? post.title : post.title_en || post.title;
  const body = language === "ar" ? post.body : post.body_en || post.body;
  const formattedDate = new Date(post.published_at || post.created_at).toLocaleDateString(
    language === "ar" ? "ar-JO" : "en-GB",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Amman",
    },
  );

  async function handleLike() {
    if (!user) {
      toast.info(t("سجّل دخولك للإعجاب بالمنشور", "Sign in to like this post"));
      return;
    }
    if (busyLike) return;
    setBusyLike(true);
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikesCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)));

    try {
      await togglePostLike({ postId: post.id });
    } catch {
      setLiked(!nextLiked);
      setLikesCount((c) => Math.max(0, c + (nextLiked ? -1 : 1)));
      toast.error(t("تعذر تحديث الإعجاب", "Could not update like"));
    } finally {
      setBusyLike(false);
    }
  }

  async function handleShare() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success(t("تم نسخ رابط المنشور", "Post link copied"));
      }
      setSharesCount((c) => c + 1);
      void recordPostShare({ postId: post.id });
    } catch {
      // user cancelled share sheet
    }
  }

  async function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !commentText.trim()) return;
    setBusyComment(true);
    try {
      const res = await addNewsComment({ postId: post.id, body: commentText.trim() });
      setComments((prev) => [...prev, res.comment]);
      setCommentText("");
      toast.success(t("تمت إضافة تعليقك", "Comment added"));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : t("تعذر إضافة التعليق", "Failed to add comment"),
      );
    } finally {
      setBusyComment(false);
    }
  }

  async function handleDeleteComment(commentId: string) {
    try {
      await deleteNewsComment({ commentId });
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      toast.success(t("تم حذف التعليق", "Comment deleted"));
    } catch {
      toast.error(t("تعذر حذف التعليق", "Failed to delete comment"));
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/news"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
      >
        {language === "ar" ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
        {t("العودة إلى مدونة رؤية عمان", "Back to RU’YA AMMAN News")}
      </Link>

      <article className="panel overflow-hidden">
        {post.cover_url && (
          <div className="aspect-[16/9] bg-muted overflow-hidden">
            <img src={post.cover_url} alt={title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="badge badge-success">{post.category}</span>
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={13} />
              {formattedDate}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold leading-snug text-foreground">{title}</h1>

          <div className="space-y-4 text-sm sm:text-base leading-8 text-foreground/90 whitespace-pre-line">
            {body}
          </div>

          <div className="pt-5 border-t flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                variant={liked ? "default" : "outline"}
                size="sm"
                onClick={handleLike}
                disabled={busyLike}
                className="gap-1.5"
              >
                <Heart size={15} className={liked ? "fill-current" : ""} />
                <span>{t("أعجبني", "Like")}</span>
                <span>({likesCount})</span>
              </Button>

              <Button variant="outline" size="sm" onClick={handleShare} className="gap-1.5">
                <Share2 size={15} />
                <span>{t("مشاركة", "Share")}</span>
                <span>({sharesCount})</span>
              </Button>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <MessageCircle size={14} />
              {comments.length} {t("تعليق", "comments")}
            </span>
          </div>
        </div>
      </article>

      <section className="panel p-6 sm:p-8 space-y-5">
        <h2 className="text-base font-semibold flex items-center gap-2">
          <MessageCircle size={18} className="text-primary" />
          {t("التعليقات والمشاركات", "Comments")} ({comments.length})
        </h2>

        {user ? (
          <form onSubmit={handleCommentSubmit} className="space-y-3">
            <Textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={t("اكتب تعليقك أو رأيك حول هذا المنشور…", "Write your comment…")}
              rows={3}
              maxLength={1000}
              required
              disabled={busyComment}
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={busyComment || !commentText.trim()}
                className="gap-1.5"
              >
                <Send size={14} />
                {busyComment ? t("جارٍ النشر…", "Posting…") : t("نشر التعليق", "Post comment")}
              </Button>
            </div>
          </form>
        ) : (
          <div className="rounded-md border bg-muted/40 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-muted-foreground">
              {t(
                "سجّل دخولك لتتمكن من إضافة تعليق أو الإعجاب بالمنشورات.",
                "Sign in to comment or like posts.",
              )}
            </span>
            <Button size="sm" variant="outline" asChild>
              <Link href="/auth">{t("تسجيل الدخول", "Sign in")}</Link>
            </Button>
          </div>
        )}

        <div className="space-y-3 pt-2">
          {!comments.length ? (
            <p className="text-xs text-muted-foreground text-center py-4">
              {t(
                "لا توجد تعليقات بعد. كن أول من يعلّق!",
                "No comments yet. Be the first to comment!",
              )}
            </p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="rounded-md border p-4 space-y-2 bg-card">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="avatar text-xs">{c.author_name.slice(0, 1)}</div>
                    <div>
                      <div className="text-xs font-semibold">{c.author_name}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {new Date(c.created_at).toLocaleString(
                          language === "ar" ? "ar-JO" : "en-GB",
                          {
                            dateStyle: "medium",
                            timeStyle: "short",
                            timeZone: "Asia/Amman",
                          },
                        )}
                      </div>
                    </div>
                  </div>
                  {user?.id === c.user_id && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteComment(c.id)}
                      title={t("حذف التعليق", "Delete comment")}
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 size={13} />
                    </Button>
                  )}
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-foreground/90">{c.body}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
