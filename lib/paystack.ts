import crypto from "crypto";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

export type BillingProduct = "starter_pack" | "agency_pro";

export const BILLING_PRODUCTS: Record<
  BillingProduct,
  {
    name: string;
    priceNgn: number;
    description: string;
    credits?: number;
    isSubscription: boolean;
  }
> = {
  starter_pack: {
    name: "Starter Export Pack (3 Proposals)",
    priceNgn: 7500,
    description: "One-time payment. Unlocks 3 unwatermarked branded DOCX & PDF exports.",
    credits: 3,
    isSubscription: false,
  },
  agency_pro: {
    name: "Agency Pro (Monthly)",
    priceNgn: 25000,
    description: "Unlimited branded DOCX & PDF exports, RFP compliance checks, and priority AI.",
    isSubscription: true,
  },
};

export interface PaystackInitResponse {
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export async function initializePaystackCheckout(params: {
  email: string;
  userId: string;
  product: BillingProduct;
  reference: string;
}) {
  if (!PAYSTACK_SECRET_KEY) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured in environment variables.");
  }

  const productInfo = BILLING_PRODUCTS[params.product];
  const amountKobo = productInfo.priceNgn * 100;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: amountKobo,
      currency: "NGN",
      reference: params.reference,
      metadata: {
        userId: params.userId,
        product: params.product,
      },
      callback_url: `${appUrl}/billing?reference=${params.reference}`,
    }),
  });

  const data = (await response.json()) as PaystackInitResponse;
  if (!data.status || !data.data?.authorization_url) {
    throw new Error(data.message || "Failed to initialize Paystack checkout.");
  }

  return data.data;
}

export async function verifyPaystackTransaction(reference: string) {
  if (!PAYSTACK_SECRET_KEY) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }

  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      },
      cache: "no-store",
    }
  );

  return response.json();
}

export function verifyPaystackWebhookSignature(signature: string | null, rawBody: string): boolean {
  if (!signature || !PAYSTACK_SECRET_KEY) return false;
  const hash = crypto
    .createHmac("sha512", PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest("hex");
  return hash === signature;
}
