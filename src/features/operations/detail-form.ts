import type { JobDetails } from "@/features/operations/domain";

export function collectJobDetails(form: FormData): Record<string, string> {
  const details: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (key.startsWith("detail__") && typeof value === "string") {
      details[key.slice("detail__".length)] = value;
    }
  }
  return details;
}

export function visibleJobDetails(details: JobDetails, keys: string[]): JobDetails {
  const visible: JobDetails = {};
  for (const key of keys) {
    const value = details[key];
    if (value !== undefined) visible[key] = value;
  }
  return visible;
}
