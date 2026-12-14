import Link from "next/link";

export default function NotFound() {
  return (
    <main className="auth-page">
      <div className="auth-form">
        <h1>الصفحة غير موجودة</h1>
        <p className="text-sm text-gray-600">الرابط الذي طلبته غير متاح أو تم نقله.</p>
        <Link className="text-sm text-emerald-700 underline" href="/">
          العودة إلى الرئيسية
        </Link>
      </div>
    </main>
  );
}
