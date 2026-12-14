import { describe, it, expect } from "vitest";

import { complaintSchema, MAX_COMPLAINT_PHOTOS } from "./domain";

const base = {
  type: "complaint" as const,
  category: "نظافة عامة",
  title: "تراكم نفايات",
  description: "توجد نفايات متراكمة أمام المدرسة منذ يومين",
};

describe("Complaint schema", () => {
  it("defaults optional media and coordinates", () => {
    const parsed = complaintSchema.parse(base);
    expect(parsed.photos).toEqual([]);
    expect(parsed.latitude).toBeNull();
    expect(parsed.longitude).toBeNull();
    expect(parsed.accuracy_m).toBeNull();
  });

  it("requires a meaningful title and description", () => {
    expect(complaintSchema.safeParse({ ...base, title: "abc" }).success).toBe(false);
    expect(complaintSchema.safeParse({ ...base, description: "short" }).success).toBe(false);
    expect(complaintSchema.safeParse({ ...base, type: "praise" }).success).toBe(false);
  });

  it("limits photos to safe data-image payloads", () => {
    const photo = "data:image/jpeg;base64,AAAA";
    const max = Array.from({ length: MAX_COMPLAINT_PHOTOS }, () => photo);
    expect(complaintSchema.safeParse({ ...base, photos: max }).success).toBe(true);
    expect(complaintSchema.safeParse({ ...base, photos: [...max, photo] }).success).toBe(false);
    expect(
      complaintSchema.safeParse({ ...base, photos: ["data:text/plain;base64,AAAA"] }).success,
    ).toBe(false);
  });

  it("validates GPS coordinate ranges", () => {
    expect(complaintSchema.safeParse({ ...base, latitude: 31.9, longitude: 35.9 }).success).toBe(
      true,
    );
    expect(complaintSchema.safeParse({ ...base, latitude: 95 }).success).toBe(false);
    expect(complaintSchema.safeParse({ ...base, longitude: -200 }).success).toBe(false);
  });
});
