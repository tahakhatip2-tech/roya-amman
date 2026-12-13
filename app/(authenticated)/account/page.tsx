import { requireUser } from "@/lib/auth/require-user";

export default async function AccountPage() {
  const user = await requireUser();

  return (
    <main className="auth-page">
      <div className="auth-form">
        <h1>حسابي وشكاواي</h1>
        <p dir="ltr">{user.email}</p>
        <p className="text-sm text-gray-600">
          Account migration placeholder. Full account view arrives in the data layer phase.
        </p>
      </div>
    </main>
  );
}
