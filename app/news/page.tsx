import type { Metadata } from "next";
import Link from "next/link";

import { SAMPLE_NEWS_POSTS } from "@/features/news/domain";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(
  "مدونة رؤية عمان",
  "تابع آخر منشورات ومبادرات رؤية عمان وشاركنا آراءك وشكاواك.",
);

export default function NewsPage() {
  return (
    <main className="min-h-screen bg-background p-6 sm:p-10">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-primary">
          ← العودة إلى الرئيسية
        </Link>
        <h1 className="mt-5 text-3xl font-bold">مدونة رؤية عمان</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          أخبار ومبادرات رؤية عمان. تُعرض المنشورات التجريبية حتى استعادة اتصال قاعدة البيانات.
        </p>

        <ul className="mt-8 space-y-4">
          {SAMPLE_NEWS_POSTS.map((post) => (
            <li key={post.id} className="rounded-lg border border-border bg-card p-5">
              <Link href={`/news/${post.id}`} className="text-lg font-semibold hover:text-primary">
                {post.title}
              </Link>
              <p className="mt-2 text-sm text-muted-foreground">{post.summary}</p>
              <div className="mt-3 text-xs text-muted-foreground">
                {post.category} · {new Date(post.published_at).toLocaleDateString("ar-JO")}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
