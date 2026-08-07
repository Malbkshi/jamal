"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { signIn } from "@/lib/auth";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error: signInError } = await signIn(email, password);
      if (signInError) throw signInError;
      router.replace("/admin");
    } catch (err) {
      console.error("Sign-in failed:", err);
      // Deliberately generic: never reveal whether the address exists.
      setError("بيانات الدخول غير صحيحة.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[80vh] place-items-center px-gutter py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-brand-soft text-brand-strong">
            <Lock size={22} />
          </span>
          <h1 className="text-headline">تسجيل دخول المشرف</h1>
          <p className="mt-3 text-sm text-muted">هذه الصفحة مخصصة لفريق المركز.</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-5 p-7">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="field-label">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              dir="ltr"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="field-label">
              كلمة المرور
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
              dir="ltr"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-brand w-full">
            {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
          </button>
        </form>
      </div>
    </div>
  );
}
