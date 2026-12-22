import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { verifyPaystackTransaction } from "@/lib/paystack";
import { fulfillPaystackReference } from "@/lib/billing";
import { BillingClient } from "@/components/billing/BillingClient";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const session = await auth();
  const userId = session?.user?.id!;
  const params = await searchParams;

  let justVerified = false;
  if (params.reference && process.env.PAYSTACK_SECRET_KEY) {
    try {
      const verification = await verifyPaystackTransaction(params.reference);
      if (verification?.status && verification?.data?.status === "success") {
        justVerified = await fulfillPaystackReference(params.reference);
      }
    } catch (err) {
      console.error("[Billing Verify Error]:", err);
    }
  }

  const dbUser = await db.query.users.findFirst({ where: eq(users.id, userId) });

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Billing & Export Packs</h1>
        <p className="mt-1 text-sm text-slate-500">
          Pay in Naira via Paystack (Card, Bank Transfer, USSD). No USD card required.
        </p>
      </div>

      <BillingClient
        plan={dbUser?.plan || "free"}
        exportCredits={dbUser?.exportCredits ?? 0}
        justVerified={justVerified}
      />
    </div>
  );
}
