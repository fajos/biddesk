import Link from "next/link";
import { redirect } from "next/navigation";
import { FileCheck2 } from "lucide-react";
import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/dashboard");
  }

  const hasGoogle = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  const hasGithub = Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <img
              src="/logo-mark.png"
              alt="BidDesk logo"
              className="h-10 w-10 rounded-xl object-contain"
            />
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Bid<span className="text-teal-700">Desk</span>
            </span>
          </Link>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Sign in to your deal desk</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            New accounts start with 1 free unwatermarked export credit.
          </p>
        </div>

        <LoginForm hasGoogle={hasGoogle} hasGithub={hasGithub} />
      </div>
    </div>
  );
}
