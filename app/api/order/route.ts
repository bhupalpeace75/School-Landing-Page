import { NextRequest, NextResponse } from "next/server";
import { enquirySchema } from "@/lib/validation";
import { submitOrder, SubmissionError } from "@/lib/order";
import { assertConfig, sheetRepository } from "@/lib/google-sheets";
import { smtpMailer } from "@/lib/email";
import { lockRequest, rateLimit } from "@/lib/request-guard";
export const runtime = "nodejs";
export const maxDuration = 120;
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function POST(request: NextRequest) {
  let release: (() => Promise<void>) | undefined;
  try {
    const origin = request.headers.get("origin");
    const configuredOrigin =
      process.env.FRONTEND_URL || process.env.NEXT_PUBLIC_SITE_URL;
    if (process.env.NODE_ENV === "production" && !configuredOrigin)
      return json(
        {
          error:
            "Online enquiries are not available yet. Please contact the school by email.",
        },
        503,
      );
    // Next's internal request URL can use localhost even when the browser uses 127.0.0.1.
    const localOrigin = `${new URL(request.url).protocol}//${request.headers.get("host") || new URL(request.url).host}`;
    const allowed = new URL(configuredOrigin || localOrigin).origin;
    if (origin && origin !== allowed)
      return json(
        { error: "Please submit your enquiry from our website." },
        403,
      );
    if (!request.headers.get("content-type")?.includes("application/json"))
      return json({ error: "Expected a JSON request." }, 415);
    if (Number(request.headers.get("content-length") || 0) > 16384)
      return json({ error: "Your request is too large." }, 413);
    // Limit the actual body, including streamed requests with no Content-Length.
    const reader = request.body?.getReader();
    if (!reader)
      return json({ error: "Please complete the enquiry form." }, 400);
    const chunks: Uint8Array[] = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > 16384) {
        await reader.cancel();
        return json({ error: "Your request is too large." }, 413);
      }
      chunks.push(value);
    }
    let body: unknown;
    try {
      body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      return json({ error: "Please send a valid enquiry." }, 400);
    }
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success)
      return json(
        {
          error: "Please check the highlighted fields.",
          fields: parsed.error.flatten().fieldErrors,
        },
        400,
      );
    const key = request.headers.get("idempotency-key");
    if (!key || !/^\w{8}-\w{4}-4\w{3}-[89ab]\w{3}-\w{12}$/i.test(key))
      return json({ error: "Please refresh the form and try again." }, 400);
    await rateLimit(
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local",
    );
    try {
      assertConfig();
    } catch {
      return json(
        {
          error:
            "Online enquiries are not available yet. Please email bhupal.peace75@gmail.com to arrange your visit.",
        },
        503,
      );
    }
    release = await lockRequest(key);
    const receipt = await submitOrder(
      parsed.data,
      key,
      sheetRepository,
      smtpMailer,
    );
    return json({ success: true, receipt });
  } catch (error) {
    if (error instanceof SubmissionError)
      return json({ error: error.message }, error.status);
    // No customer data, credentials, provider response bodies, or raw errors in logs.
    console.error("School enquiry could not complete.", {
      category:
        error instanceof Error && /^SHEETS_\d+$/.test(error.message)
          ? error.message
          : "INTEGRATION_FAILURE",
    });
    return json(
      {
        error:
          "We could not complete your confirmation. Your enquiry may already be saved. Please retry using this same form; if the issue continues, email bhupal.peace75@gmail.com.",
      },
      502,
    );
  } finally {
    if (release)
      try {
        await release();
      } catch {
        console.error("Enquiry lock cleanup deferred until expiry.");
      }
  }
}
