import { requireRole } from "@/lib/auth/require-role";

export default async function ManagePage() {
  const { role, workspaceId } = await requireRole(["owner", "manager"]);

  return (
    <main className="auth-page">
      <div className="auth-form">
        <h1>مساحة شركتي</h1>
        <p>الدور: {role}</p>
        <p dir="ltr" className="text-xs">
          {workspaceId}
        </p>
        <p className="text-sm text-gray-600">
          Management migration placeholder. Full management UI arrives in the components phase.
        </p>
      </div>
    </main>
  );
}
