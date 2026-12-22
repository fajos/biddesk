import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { AppSidebar } from "@/components/layout/AppSidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const dbUser = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
  });

  if (!dbUser) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar
        userName={dbUser.name || "Workspace User"}
        userEmail={dbUser.email}
        plan={dbUser.plan}
        exportCredits={dbUser.exportCredits}
      />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
