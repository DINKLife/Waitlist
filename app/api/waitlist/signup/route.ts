import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { logger } from "@/lib/utils/logger";

function isValidEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;

  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  try {
    const rawEmail = typeof body.email === "string" ? body.email.trim() : "";
    const name =
      typeof body.name === "string" ? body.name.trim() || null : null;

    const email = rawEmail.toLowerCase();
    const nameHasHtml = typeof name === "string" && /[<>]/.test(name);

    // #region agent log
    fetch("http://127.0.0.1:7242/ingest/ce7c4f5c-37e4-4479-ae77-cd285fcb84b1", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "45aa29",
      },
      body: JSON.stringify({
        sessionId: "45aa29",
        runId: "pre-fix",
        hypothesisId: "H1",
        location: "app/api/waitlist/signup/route.ts:31",
        message: "Waitlist request parsed",
        data: { hasName: Boolean(name), nameHasHtml },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion agent log

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 },
      );
    }

    const inserted = await prisma.$executeRaw`
      INSERT INTO "WaitlistEntry" ("email", "name", "source")
      VALUES (${email}, ${name}, 'signup_api')
      ON CONFLICT ("email") DO NOTHING;
    `;

    if (Number(inserted) > 0) {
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
            hypothesisId: "H5",
            location: "app/api/waitlist/signup/route.ts:66",
            message: "Waitlist entry stored",
            data: { emailLength: email.length, hasName: Boolean(name) },
            timestamp: Date.now(),
          }),
        },
      ).catch(() => {});
      // #endregion agent log
    } else {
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
            hypothesisId: "H6",
            location: "app/api/waitlist/signup/route.ts:92",
            message: "Waitlist duplicate email ignored",
            data: { emailLength: email.length },
            timestamp: Date.now(),
          }),
        },
      ).catch(() => {});
      // #endregion agent log
    }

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
        hypothesisId: "H4",
        location: "app/api/waitlist/signup/route.ts:58",
        message: "Skipping SendGrid; Stripe waitlist path",
        data: { waitlistPath: "stripe_tier" },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion agent log

    return NextResponse.json({
      success: true,
      message: "Waitlist signup is now handled via Stripe.",
    });
  } catch (e) {
    logger.error("waitlist signup", e);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
