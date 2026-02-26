import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripePriceTier1 = process.env.STRIPE_PRICE_TIER_1;
const stripePriceTier2 = process.env.STRIPE_PRICE_TIER_2;
const stripePriceTier3 = process.env.STRIPE_PRICE_TIER_3;

const siteUrl =
  process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ??
  "http://localhost:3001";

type TierId = "tier_1" | "tier_2" | "tier_3";

const priceMap: Record<TierId, string | undefined> = {
  tier_1: stripePriceTier1,
  tier_2: stripePriceTier2,
  tier_3: stripePriceTier3,
};

export async function POST(req: Request) {
  if (!stripeSecretKey) {
    return NextResponse.json(
      { error: "Stripe is not configured." },
      { status: 500 },
    );
  }

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: "2024-06-20",
  });

  let body: { tierId?: string } = {};
  try {
    body = (await req.json()) as { tierId?: string };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const tierId = (body.tierId ?? "").toLowerCase() as TierId;
  const priceId = priceMap[tierId];

  // #region agent log
  fetch("http://127.0.0.1:7242/ingest/ce7c4f5c-37e4-4479-ae77-cd285fcb84b1", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Debug-Session-Id": "45aa29",
    },
    body: JSON.stringify({
      sessionId: "45aa29",
      runId: "post-fix",
      hypothesisId: "H7",
      location: "app/api/stripe/create-checkout-session/route.ts:52",
      message: "Stripe checkout request received",
      data: { tierId, hasPriceId: Boolean(priceId) },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion agent log

  if (!priceId) {
    return NextResponse.json(
      { error: "Unknown or unavailable tier." },
      { status: 400 },
    );
  }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${siteUrl}/?checkout=success`,
      cancel_url: `${siteUrl}/?checkout=cancel`,
      metadata: {
        tierId,
        source: "founders_club",
      },
    });

    // #region agent log
    fetch(
      "http://127.0.0.1:7242/ingest/ce7c4f5c-37e4-4479-ae77-cd285fcb84b1",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Debug-Session-Id": "45aa29",
        },
        body: JSON.stringify({
          sessionId: "45aa29",
          runId: "post-fix",
          hypothesisId: "H8",
          location: "app/api/stripe/create-checkout-session/route.ts:76",
          message: "Stripe checkout session created",
          data: { tierId, hasUrl: Boolean(session.url) },
          timestamp: Date.now(),
        }),
      },
    ).catch(() => {});
    // #endregion agent log

    return NextResponse.json({ url: session.url });
  } catch (error) {
    return NextResponse.json(
      { error: "Unable to create checkout session." },
      { status: 500 },
    );
  }
}
