import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { transactions, users } from "@/lib/schema";
import { BILLING_PRODUCTS, type BillingProduct } from "@/lib/paystack";

export async function fulfillPaystackReference(reference: string): Promise<boolean> {
  const tx = await db.query.transactions.findFirst({
    where: eq(transactions.reference, reference),
  });

  if (!tx || tx.status === "success") {
    return Boolean(tx && tx.status === "success");
  }

  const user = await db.query.users.findFirst({ where: eq(users.id, tx.userId) });
  if (!user) return false;

  const product = tx.product as BillingProduct;
  const info = BILLING_PRODUCTS[product];
  if (!info) return false;

  await db
    .update(transactions)
    .set({ status: "success" })
    .where(eq(transactions.id, tx.id));

  if (product === "agency_pro") {
    const expires = new Date();
    expires.setDate(expires.getDate() + 30);
    await db
      .update(users)
      .set({ plan: "pro", subscriptionExpiresAt: expires })
      .where(eq(users.id, user.id));
  } else if (product === "starter_pack") {
    await db
      .update(users)
      .set({ exportCredits: user.exportCredits + (info.credits || 3) })
      .where(eq(users.id, user.id));
  }

  return true;
}
