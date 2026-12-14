import type { Metadata } from "next";

import { NewsIndex } from "@/components/news-next/news-index";
import { listNewsPosts } from "@/features/news/data";
import { pageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata(
  "مدونة رؤية عمان",
  "تابع آخر منشورات ومبادرات رؤية عمان وشاركنا آراءك وشكاواك.",
);

export default async function NewsPage() {
  const { posts } = await listNewsPosts();
  return <NewsIndex posts={posts} />;
}
