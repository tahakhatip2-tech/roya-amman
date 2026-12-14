"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="auth-page">
      <div className="auth-form">
        <h1>حدث خطأ غير متوقع</h1>
        <p className="form-error">{error.message}</p>
        <Button type="button" onClick={reset}>
          إعادة المحاولة
        </Button>
      </div>
    </main>
  );
}
