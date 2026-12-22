import { verifyPaystackWebhookSignature } from "@/lib/paystack";
import { fulfillPaystackReference } from "@/lib/billing";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-paystack-signature");

    if (!verifyPaystackWebhookSignature(signature, rawBody)) {
      return Response.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    if (event?.event === "charge.success" && event?.data?.reference) {
      await fulfillPaystackReference(String(event.data.reference));
    }

    return Response.json({ received: true });
  } catch (err: any) {
    console.error("[Paystack Webhook Error]:", err);
    return Response.json({ error: "Webhook error" }, { status: 500 });
  }
}
