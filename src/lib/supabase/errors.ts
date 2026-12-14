export type SupabaseErrorLike = { code?: string; message?: string } | null;

export function isMissingRelation(error: SupabaseErrorLike): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    error.message?.includes("does not exist") === true ||
    error.message?.includes("Could not find the table") === true
  );
}
