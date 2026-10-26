const DAY = 86_400_000;
const EPOCH = 25_569;
const NEPAL_OFFSET = 345 / 1440;
export function toSheetDate(iso: string) {
  return Date.parse(iso) / DAY + EPOCH + NEPAL_OFFSET;
}
export function fromSheetDate(value: string | number) {
  const date =
    typeof value === "number"
      ? new Date(Math.round((value - EPOCH - NEPAL_OFFSET) * DAY))
      : new Date(value);
  return date.toISOString();
}
