import { HEADERS, sheetsRequest, tabRange } from "../lib/google-sheets";

const rgb = (hex: string) => ({
  red: parseInt(hex.slice(1, 3), 16) / 255,
  green: parseInt(hex.slice(3, 5), 16) / 255,
  blue: parseInt(hex.slice(5, 7), 16) / 255,
});
const forest = rgb("#2E6B4F"),
  cream = rgb("#FFF8EC"),
  ink = rgb("#263238");
const statuses = [
  ["New Enquiry", "#FFF0C2", "#765D16"],
  ["Contacted", "#DEEEF4", "#285C71"],
  ["Visit Scheduled", "#E9E1F4", "#634783"],
  ["Enrolled", "#DDEDDD", "#2E6B4F"],
  ["Cancelled", "#F8E3DF", "#8A4438"],
];
async function main() {
  for (const key of [
    "GOOGLE_SHEET_ID",
    "GOOGLE_SHEET_TAB_NAME",
    "GOOGLE_SERVICE_ACCOUNT_EMAIL",
    "GOOGLE_PRIVATE_KEY",
  ])
    if (!process.env[key]) throw new Error("CONFIG_MISSING");
  const meta = await sheetsRequest(
    "?fields=sheets(properties,bandedRanges,conditionalFormats)",
  );
  let tab = meta.sheets?.find(
    (s: { properties: { title: string } }) =>
      s.properties.title === process.env.GOOGLE_SHEET_TAB_NAME,
  );
  if (!tab) {
    const result = await sheetsRequest(":batchUpdate", "POST", {
      requests: [
        {
          addSheet: {
            properties: {
              title: process.env.GOOGLE_SHEET_TAB_NAME,
              index: 0,
              gridProperties: { rowCount: 5000, columnCount: 20 },
            },
          },
        },
      ],
    });
    tab = result.replies[0].addSheet;
  }
  const id = tab.properties.sheetId;
  const existing = await sheetsRequest(
    `/values/${encodeURIComponent(tabRange("A1:T1"))}`,
  );
  const first = existing.values?.[0] ?? [];
  if (first.length && HEADERS.some((v, i) => first[i] !== v))
    throw new Error("SHEET_HEADERS_INVALID");
  await sheetsRequest(
    `/values/${encodeURIComponent(tabRange("A1:T1"))}?valueInputOption=RAW`,
    "PUT",
    { values: [HEADERS] },
  );
  const rows = tab.properties.gridProperties.rowCount;
  const all = {
    sheetId: id,
    startRowIndex: 0,
    endRowIndex: rows,
    startColumnIndex: 0,
    endColumnIndex: 20,
  };
  const body = { ...all, startRowIndex: 1 };
  const column = (start: number, end = start + 1) => ({
    ...body,
    startColumnIndex: start,
    endColumnIndex: end,
  });
  const width = (start: number, end: number, pixelSize: number) => ({
    updateDimensionProperties: {
      range: {
        sheetId: id,
        dimension: "COLUMNS",
        startIndex: start,
        endIndex: end,
      },
      properties: { pixelSize },
      fields: "pixelSize",
    },
  });
  const requests: unknown[] = [
    {
      updateSpreadsheetProperties: {
        properties: { timeZone: "Asia/Kathmandu" },
        fields: "timeZone",
      },
    },
    {
      updateSheetProperties: {
        properties: {
          sheetId: id,
          tabColorStyle: { rgbColor: forest },
          gridProperties: {
            frozenRowCount: 1,
            frozenColumnCount: 3,
            hideGridlines: true,
          },
        },
        fields:
          "tabColorStyle,gridProperties.frozenRowCount,gridProperties.frozenColumnCount,gridProperties.hideGridlines",
      },
    },
    {
      repeatCell: {
        range: all,
        cell: {
          userEnteredFormat: {
            textFormat: {
              fontFamily: "Arial",
              fontSize: 10,
              foregroundColor: ink,
            },
            verticalAlignment: "MIDDLE",
            horizontalAlignment: "LEFT",
            wrapStrategy: "WRAP",
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      repeatCell: {
        range: { ...all, endRowIndex: 1 },
        cell: {
          userEnteredFormat: {
            backgroundColor: forest,
            textFormat: {
              fontFamily: "Arial",
              fontSize: 10,
              bold: true,
              foregroundColor: rgb("#FFFFFF"),
            },
            horizontalAlignment: "CENTER",
            verticalAlignment: "MIDDLE",
            wrapStrategy: "WRAP",
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      updateBorders: {
        range: { ...all, endRowIndex: 1 },
        bottom: { style: "SOLID_MEDIUM", color: rgb("#F4C95D") },
        innerVertical: { style: "SOLID", color: rgb("#FFFFFF") },
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId: id, dimension: "ROWS", startIndex: 0, endIndex: 1 },
        properties: { pixelSize: 54 },
        fields: "pixelSize",
      },
    },
    {
      updateDimensionProperties: {
        range: {
          sheetId: id,
          dimension: "ROWS",
          startIndex: 1,
          endIndex: rows,
        },
        properties: { pixelSize: 52 },
        fields: "pixelSize",
      },
    },
    {
      repeatCell: {
        range: column(1),
        cell: {
          userEnteredFormat: {
            numberFormat: { type: "DATE_TIME", pattern: "dd mmm yyyy, hh:mm" },
          },
        },
        fields: "userEnteredFormat.numberFormat",
      },
    },
    {
      repeatCell: {
        range: column(7),
        cell: {
          userEnteredFormat: {
            horizontalAlignment: "CENTER",
            numberFormat: { type: "NUMBER", pattern: "0" },
          },
        },
        fields:
          "userEnteredFormat.horizontalAlignment,userEnteredFormat.numberFormat",
      },
    },
    {
      repeatCell: {
        range: column(8, 10),
        cell: {
          userEnteredFormat: {
            horizontalAlignment: "RIGHT",
            numberFormat: { type: "CURRENCY", pattern: '"Rs. "#,##0' },
          },
        },
        fields:
          "userEnteredFormat.horizontalAlignment,userEnteredFormat.numberFormat",
      },
    },
    {
      repeatCell: {
        range: column(9),
        cell: {
          userEnteredFormat: {
            textFormat: {
              bold: true,
              foregroundColor: forest,
              fontSize: 10,
              fontFamily: "Arial",
            },
          },
        },
        fields: "userEnteredFormat.textFormat",
      },
    },
    {
      setDataValidation: {
        range: column(11),
        rule: {
          condition: {
            type: "ONE_OF_LIST",
            values: statuses.map(([userEnteredValue]) => ({
              userEnteredValue,
            })),
          },
          strict: true,
          showCustomUi: true,
        },
      },
    },
    { setBasicFilter: { filter: { range: all } } },
    width(0, 1, 220),
    width(1, 2, 190),
    width(2, 3, 185),
    width(3, 4, 155),
    width(4, 5, 255),
    width(5, 6, 275),
    width(6, 7, 205),
    width(7, 8, 90),
    width(8, 9, 135),
    width(9, 10, 150),
    width(10, 11, 240),
    width(11, 12, 160),
    width(12, 13, 360),
    width(17, 18, 240),
    width(18, 19, 250),
    width(19, 20, 145),
    {
      updateDimensionProperties: {
        range: {
          sheetId: id,
          dimension: "COLUMNS",
          startIndex: 13,
          endIndex: 17,
        },
        properties: { hiddenByUser: true },
        fields: "hiddenByUser",
      },
    },
    ...(tab.bandedRanges ?? []).map((band: { bandedRangeId: number }) => ({
      deleteBanding: { bandedRangeId: band.bandedRangeId },
    })),
    {
      addBanding: {
        bandedRange: {
          range: all,
          rowProperties: {
            headerColor: forest,
            firstBandColor: rgb("#FFFFFF"),
            secondBandColor: cream,
          },
        },
      },
    },
  ];
  const rules = tab.conditionalFormats ?? [];
  for (let index = rules.length - 1; index >= 0; index--) {
    if (
      rules[index].ranges?.every(
        (r: { startColumnIndex: number; endColumnIndex: number }) =>
          r.startColumnIndex === 11 && r.endColumnIndex === 12,
      ) &&
      statuses.some(
        ([s]) =>
          rules[index].booleanRule?.condition?.values?.[0]?.userEnteredValue ===
          s,
      )
    )
      requests.push({ deleteConditionalFormatRule: { sheetId: id, index } });
  }
  for (const [status, bg, fg] of statuses)
    requests.push({
      addConditionalFormatRule: {
        index: 0,
        rule: {
          ranges: [column(11)],
          booleanRule: {
            condition: {
              type: "TEXT_EQ",
              values: [{ userEnteredValue: status }],
            },
            format: {
              backgroundColor: rgb(bg),
              textFormat: { foregroundColor: rgb(fg), bold: true },
            },
          },
        },
      },
    });
  await sheetsRequest(":batchUpdate", "POST", { requests });
  console.log(
    "Admissions sheet prepared: forest header, cream banding, frozen identifiers, Nepal dates, rupee fees, filters, status colors, and private tracking columns.",
  );
  console.log(
    `Open: https://docs.google.com/spreadsheets/d/${process.env.GOOGLE_SHEET_ID}/edit#gid=${id}`,
  );
}
main().catch((error) => {
  const message = error instanceof Error ? error.message : "";
  console.error(
    "Sheet setup failed:",
    /^(SHEET_HEADERS_INVALID|CONFIG_MISSING|SHEETS_\d+)$/.test(message)
      ? message
      : "INTEGRATION_FAILURE",
  );
  process.exitCode = 1;
});
