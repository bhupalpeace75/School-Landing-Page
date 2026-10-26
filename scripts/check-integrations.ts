import { createPrivateKey } from "node:crypto";
import { createSmtpTransport } from "../lib/smtp";
import { sheetsRequest } from "../lib/google-sheets";

async function main() {
  createPrivateKey(process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n"));
  const checks = await Promise.allSettled([
    sheetsRequest("?fields=spreadsheetId,properties.title,sheets.properties"),
    createSmtpTransport().then((transport) => transport.verify()),
  ]);
  for (const [i, check] of checks.entries()) {
    const service = i === 0 ? "Google Sheets" : "Gmail SMTP";
    if (check.status === "fulfilled") {
      console.log(`${service}: connected`);
      if (i === 0)
        console.log(
          JSON.stringify({
            title: check.value.properties.title,
            tabs: check.value.sheets.map(
              (s: { properties: { title: string } }) => s.properties.title,
            ),
          }),
        );
    } else {
      const error = check.reason;
      const message = String(error?.message ?? "");
      const reason =
        error?.responseCode === 535
          ? "SMTP_AUTH_REJECTED"
          : message.includes("invalid_grant")
            ? "GOOGLE_CREDENTIAL_REJECTED"
            : error?.code ||
              /SHEETS_\d+/.exec(message)?.[0] ||
              "CONNECTION_FAILED";
      console.error(`${service}: ${reason}`);
      process.exitCode = 1;
    }
  }
}
main().catch(() => {
  console.error("Configuration validation failed. No secrets were logged.");
  process.exitCode = 1;
});
