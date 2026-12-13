import { requireUser } from "@/lib/auth/require-user";

export default async function WorkerPage() {
  const user = await requireUser();

  return (
    <main className="auth-page">
      <div className="auth-form">
        <h1>الحضور والانصراف</h1>
        <p dir="ltr">{user.email}</p>
        <p className="text-sm text-gray-600">
          Worker attendance migration placeholder. GPS and camera parity arrives in the field phase.
        </p>
      </div>
    </main>
  );
}
