import fs from "node:fs/promises";
import { GoogleAuth } from "google-auth-library";
import { sheetsRequest } from "../lib/google-sheets";

async function main() {
  const meta = await sheetsRequest(
    "?fields=sheets(properties,bandedRanges,conditionalFormats,basicFilter)",
  );
  const sheet = meta.sheets.find(
    (s: { properties: { title: string } }) =>
      s.properties.title === process.env.GOOGLE_SHEET_TAB_NAME,
  );
  const auth = new GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  const { token } = await (await auth.getClient()).getAccessToken();
  const url = `https://docs.google.com/spreadsheets/d/${process.env.GOOGLE_SHEET_ID}/export?format=pdf&gid=${sheet.properties.sheetId}&range=A1:M4&portrait=false&size=A3&fitw=true&sheetnames=false&printtitle=false&pagenumbers=false&gridlines=false&fzr=true&cachebust=${Date.now()}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("pdf"))
    throw new Error("EXPORT_UNAVAILABLE");
  await fs.mkdir("test-results", { recursive: true });
  await fs.writeFile(
    "test-results/admissions-sheet-preview.pdf",
    Buffer.from(await response.arrayBuffer()),
  );
  console.log("Native Google Sheets PDF preview exported.");
  console.log(
    JSON.stringify({
      frozenRows: sheet.properties.gridProperties.frozenRowCount,
      frozenColumns: sheet.properties.gridProperties.frozenColumnCount,
      banding: sheet.bandedRanges.length,
      statusRules: sheet.conditionalFormats.length,
      filter: Boolean(sheet.basicFilter),
    }),
  );
}
main().catch(() => {
  console.error(
    "Native sheet preview unavailable; inspect the sheet link while signed in.",
  );
  process.exitCode = 1;
});
