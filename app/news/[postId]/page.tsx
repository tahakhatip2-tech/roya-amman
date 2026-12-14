import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NewsPortalLayout } from "@/components/news-next/news-app-bar";
import { PostDetailView } from "@/components/news-next/post-detail";
import { getNewsPostDetail } from "@/features/news/data";
import { pageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

type PostParams = { postId: string };

export const metadata: Metadata = pageMetadata(
  "تفاصيل المنشور — رؤية عمان",
  "Read full post details, comments, and interactions on RU’YA AMMAN.",
);

export default async function NewsPostPage({ params }: { params: Promise<PostParams> }) {
  const { postId } = await params;
  const result = await getNewsPostDetail(postId);

  if (!result) {
    notFound();
  }

  return (
    <NewsPortalLayout>
      <PostDetailView post={result.post} initialComments={result.comments} />
    </NewsPortalLayout>
  );
}
