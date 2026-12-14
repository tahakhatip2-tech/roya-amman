import { describe, it, expect } from "vitest";

import { commentSchema, newsCategories, SAMPLE_NEWS_POSTS } from "./domain";

describe("News comment schema", () => {
  it("trims bodies and rejects empty or oversized comments", () => {
    expect(commentSchema.parse({ postId: "post-1", body: "  مرحبا  " }).body).toBe("مرحبا");
    expect(commentSchema.safeParse({ postId: "post-1", body: "   " }).success).toBe(false);
    expect(commentSchema.safeParse({ postId: "post-1", body: "x".repeat(1001) }).success).toBe(
      false,
    );
    expect(commentSchema.safeParse({ postId: "", body: "مرحبا" }).success).toBe(false);
  });
});

describe("News categories", () => {
  it("starts with the all-posts filter", () => {
    expect(newsCategories[0]).toBe("الكل");
    expect(newsCategories).toContain("مبادرات");
  });
});

describe("Sample news fallback", () => {
  it("ships published posts with unique ids and slugs", () => {
    expect(SAMPLE_NEWS_POSTS.length).toBeGreaterThan(0);
    expect(new Set(SAMPLE_NEWS_POSTS.map((post) => post.id)).size).toBe(SAMPLE_NEWS_POSTS.length);
    expect(new Set(SAMPLE_NEWS_POSTS.map((post) => post.slug)).size).toBe(SAMPLE_NEWS_POSTS.length);
    expect(SAMPLE_NEWS_POSTS.every((post) => post.published)).toBe(true);
  });
});
