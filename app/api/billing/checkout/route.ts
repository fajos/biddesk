import { v4 as uuidv4 } from "uuid";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { transactions, users } from "@/lib/schema";
import {
  BILLING_PRODUCTS,
  initializePaystackCheckout,
  type BillingProduct,
} from "@/lib/paystack";

export async function POST(req: Request) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { product } = (await req.json()) as { product: BillingProduct };
    if (!product || !(product in BILLING_PRODUCTS)) {
      return Response.json({ error: "Invalid product selected." }, { status: 400 });
    }

    const dbUser = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (!dbUser?.email) {
      return Response.json({ error: "User email not found." }, { status: 400 });
    }

    const reference = `BD_${Date.now()}_${uuidv4().slice(0, 8).toUpperCase()}`;
    const info = BILLING_PRODUCTS[product];

    await db.insert(transactions).values({
      id: uuidv4(),
      userId,
      reference,
      amount: info.priceNgn * 100,
      currency: "NGN",
      product,
      status: "pending",
      createdAt: new Date(),
    });

    const checkout = await initializePaystackCheckout({
      email: dbUser.email,
      userId,
      product,
      reference,
    });

    return Response.json({ url: checkout.authorization_url, reference: checkout.reference });
  } catch (err: any) {
    console.error("[Paystack Checkout Error]:", err);
    return Response.json(
      { error: err?.message || "Failed to start Paystack checkout." },
      { status: 500 }
    );
  }
}
