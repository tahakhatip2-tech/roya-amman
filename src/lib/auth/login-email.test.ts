import { describe, expect, it } from "vitest";

import { isValidPhone, normalizePhone, phoneToLoginEmail } from "./login-email";

describe("Employee phone login identity", () => {
  it("normalises Jordanian local and international formats", () => {
    expect(normalizePhone("0791234567")).toBe("962791234567");
    expect(normalizePhone("+962 79 123 4567")).toBe("962791234567");
    expect(normalizePhone("00962-79-123-4567")).toBe("962791234567");
    expect(normalizePhone("")).toBeNull();
    expect(normalizePhone("abc")).toBeNull();
  });

  it("derives a stable login email from the phone", () => {
    expect(phoneToLoginEmail("0791234567")).toBe("962791234567@staff.roya-amman.app");
    expect(phoneToLoginEmail("+962791234567")).toBe("962791234567@staff.roya-amman.app");
    expect(phoneToLoginEmail("")).toBeNull();
  });

  it("checks phone length bounds", () => {
    expect(isValidPhone("0791234567")).toBe(true);
    expect(isValidPhone("123")).toBe(false);
    expect(isValidPhone("")).toBe(false);
  });
});
