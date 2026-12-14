import type { Metadata } from "next";

import { AccountView } from "@/components/news-next/account-view";
import { getMyComplaints } from "@/features/complaints/data";
import { requireUser } from "@/lib/auth/require-user";
import { pageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata(
  "حسابي — رؤية عمان",
  "Manage your profile and track your complaints and suggestions.",
);

export default async function AccountPage() {
  const user = await requireUser();
  const { complaints } = await getMyComplaints();
  const displayName = (user.user_metadata?.["display_name"] as string | undefined) ?? "";

  return (
    <AccountView
      email={user.email ?? ""}
      initialDisplayName={displayName}
      complaints={complaints}
    />
  );
}
