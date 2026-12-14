import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SAMPLE_NEWS_POSTS } from "@/features/news/domain";
import { pageMetadata } from "@/lib/metadata";

type PostParams = { postId: string };

function findSample(postId: string) {
  return SAMPLE_NEWS_POSTS.find((post) => post.id === postId) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PostParams>;
}): Promise<Metadata> {
  const { postId } = await params;
  const post = findSample(postId);

  if (!post) {
    notFound();
  }

  return pageMetadata(post.title, post.summary);
}

export default async function NewsPostPage({ params }: { params: Promise<PostParams> }) {
  const { postId } = await params;
  const post = findSample(postId);

  if (!post) {
    notFound();
  }

  const paragraphs = post.body.split("\n\n").filter(Boolean);

  return (
    <main className="min-h-screen bg-background p-6 sm:p-10">
      <article className="mx-auto max-w-2xl">
        <Link href="/news" className="text-sm text-primary">
          ← العودة إلى المدونة
        </Link>
        <h1 className="mt-5 text-3xl font-bold leading-snug">{post.title}</h1>
        <div className="mt-3 text-xs text-muted-foreground">
          {post.category} · {new Date(post.published_at).toLocaleDateString("ar-JO")}
        </div>
        <p className="mt-6 text-base leading-8 text-muted-foreground">{post.summary}</p>
        <div className="mt-6 space-y-4">
          {paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="text-base leading-8">
              {paragraph}
            </p>
          ))}
        </div>
      </article>
    </main>
  );
}
