import { describe, it, expect } from "vitest";

import {
  attendanceAllowed,
  attendanceSchema,
  employeeAccountSchema,
  insideZone,
  jobFieldsSchema,
  jobTitleSchema,
  netWeight,
  readJobDetails,
  recordSchema,
  sectionSchema,
  validateJobDetails,
} from "./domain";

const zone = { latitude: 31.9539, longitude: 35.9106, radius_m: 500 };

describe("Attendance rules", () => {
  it("requires the location to be inside the assigned 500 metre zone", () => {
    expect(insideZone(31.9539, 35.9106, zone)).toBe(true);
    expect(insideZone(31.9739, 35.9106, zone)).toBe(false);
  });

  it("rejects location accuracy greater than 100 metres", () => {
    expect(attendanceAllowed(31.9539, 35.9106, 101, zone)).toBe(false);
    expect(attendanceAllowed(31.9539, 35.9106, 100, zone)).toBe(true);
    expect(attendanceAllowed(31.9539, 35.9106, -1, zone)).toBe(false);
  });

  it("only accepts jpeg camera captures within GPS bounds", () => {
    const valid = {
      latitude: 31.9539,
      longitude: 35.9106,
      accuracy: 25,
      type: "check_in",
      photo: "data:image/jpeg;base64,AAAA",
    };
    expect(attendanceSchema.safeParse(valid).success).toBe(true);
    expect(
      attendanceSchema.safeParse({ ...valid, photo: "data:image/png;base64,AAAA" }).success,
    ).toBe(false);
    expect(attendanceSchema.safeParse({ ...valid, type: "break" }).success).toBe(false);
    expect(attendanceSchema.safeParse({ ...valid, accuracy: 101 }).success).toBe(false);
    expect(attendanceSchema.safeParse({ ...valid, latitude: 91 }).success).toBe(false);
  });
});

describe("Weighbridge rule", () => {
  it("subtracts tare from gross weight", () => {
    expect(netWeight(18000, 11000)).toBe(7000);
    expect(() => netWeight(5000, 6000)).toThrow();
    expect(() => netWeight(Number.NaN, 1000)).toThrow();
  });
});

describe("Record validation", () => {
  it("applies safe defaults and trims names", () => {
    const parsed = recordSchema.parse({ entity: "cities", name: "  Amman  " });
    expect(parsed.name).toBe("Amman");
    expect(parsed.code).toBe("");
    expect(parsed.radius_m).toBe(500);
    expect(parsed.latitude).toBe(31.9539);
    expect(parsed.longitude).toBe(35.9106);
  });

  it("coerces numeric strings and rejects unknown entities", () => {
    const parsed = recordSchema.parse({
      entity: "zones",
      name: "Zone A",
      latitude: "31.9",
      radius_m: "750",
    });
    expect(parsed.latitude).toBe(31.9);
    expect(parsed.radius_m).toBe(750);
    expect(recordSchema.safeParse({ entity: "workspaces", name: "Nope" }).success).toBe(false);
    expect(recordSchema.safeParse({ entity: "cities", name: "A" }).success).toBe(false);
  });

  it("only allows known navigation sections", () => {
    expect(sectionSchema.safeParse("dashboard").success).toBe(true);
    expect(sectionSchema.safeParse("attendance").success).toBe(true);
    expect(sectionSchema.safeParse("home").success).toBe(false);
  });
});

describe("Employee account registration", () => {
  const base = {
    name: "  أحمد الموظف  ",
    phone: "0791234567",
    password: "StrongPass1!",
    job_title: "عامل نظافة",
    city_id: "",
    zone_id: "",
    new_zone: {
      name: "منطقة أحمد",
      latitude: "31.95",
      longitude: "35.91",
      radius_m: "650",
    },
  };

  it("trims names and coerces map coordinates for a new zone", () => {
    const parsed = employeeAccountSchema.parse(base);
    expect(parsed.name).toBe("أحمد الموظف");
    expect(parsed.new_zone?.latitude).toBe(31.95);
    expect(parsed.new_zone?.radius_m).toBe(650);
  });

  it("rejects short passwords and out-of-range coordinates", () => {
    expect(employeeAccountSchema.safeParse({ ...base, password: "short" }).success).toBe(false);
    expect(
      employeeAccountSchema.safeParse({
        ...base,
        new_zone: { ...base.new_zone, latitude: 95 },
      }).success,
    ).toBe(false);
    expect(employeeAccountSchema.safeParse({ ...base, phone: "12" }).success).toBe(false);
  });

  it("accepts a catalogue job title id or an empty value", () => {
    expect(
      employeeAccountSchema.parse({
        ...base,
        job_title_id: "00000000-0000-4000-8000-000000000000",
      }).job_title_id,
    ).toBe("00000000-0000-4000-8000-000000000000");
    expect(employeeAccountSchema.parse({ ...base, job_title_id: "" }).job_title_id).toBe("");
    expect(employeeAccountSchema.safeParse({ ...base, job_title_id: "not-a-uuid" }).success).toBe(
      false,
    );
  });
});

describe("Job titles", () => {
  it("trims names and defaults the code", () => {
    const parsed = jobTitleSchema.parse({ name: "  مدير قسم  " });
    expect(parsed.name).toBe("مدير قسم");
    expect(parsed.code).toBe("");
  });

  it("rejects names outside 2-80 characters", () => {
    expect(jobTitleSchema.safeParse({ name: "ا" }).success).toBe(false);
    expect(jobTitleSchema.safeParse({ name: "ا".repeat(81) }).success).toBe(false);
  });
});

describe("Job title dynamic fields", () => {
  const fields = jobFieldsSchema.parse([
    { key: "license_number", label_ar: "رقم الرخصة", type: "text", required: true },
    { key: "license_expiry", label_ar: "تاريخ الانتهاء", type: "date", required: true },
    {
      key: "license_category",
      label_ar: "الفئة",
      type: "select",
      required: true,
      options: ["خصوصي", "عمومي"],
    },
    { key: "experience_years", label_ar: "سنوات الخبرة", type: "number" },
    { key: "agreed", label_ar: "أوافق", type: "checkbox", required: true },
  ]);

  it("normalises values, converts checkboxes and ignores unknown keys", () => {
    const details = validateJobDetails(fields, {
      license_number: "  12345  ",
      license_expiry: "2027-01-01",
      license_category: "خصوصي",
      experience_years: "5",
      agreed: "on",
      injected: "ignored",
    });
    expect(details).toEqual({
      license_number: "12345",
      license_expiry: "2027-01-01",
      license_category: "خصوصي",
      experience_years: "5",
      agreed: true,
    });
  });

  it("rejects missing required fields and invalid values", () => {
    expect(() =>
      validateJobDetails(fields, {
        license_expiry: "2027-01-01",
        license_category: "خصوصي",
        agreed: "on",
      }),
    ).toThrow();
    expect(() =>
      validateJobDetails(fields, {
        license_number: "12345",
        license_expiry: "2027-01-01",
        license_category: "غير معروف",
        agreed: "on",
      }),
    ).toThrow();
    expect(() =>
      validateJobDetails(fields, {
        license_number: "12345",
        license_expiry: "2027-01-01",
        license_category: "خصوصي",
        experience_years: "abc",
        agreed: "on",
      }),
    ).toThrow();
    expect(() =>
      validateJobDetails(fields, {
        license_number: "12345",
        license_expiry: "2027-01-01",
        license_category: "خصوصي",
        agreed: "on",
      }),
    ).not.toThrow();
  });

  it("keeps only optional fields that were provided", () => {
    const details = validateJobDetails(fields, {
      license_number: "12345",
      license_expiry: "2027-01-01",
      license_category: "خصوصي",
      agreed: true,
    });
    expect(details).not.toHaveProperty("experience_years");
  });

  it("reads stored details defensively", () => {
    expect(readJobDetails({ a: "b", flag: true })).toEqual({ a: "b", flag: true });
    expect(readJobDetails(null)).toEqual({});
    expect(readJobDetails([1, 2])).toEqual({});
  });
});
