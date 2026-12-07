import { CREATOR_CSV_HEADERS } from "@/lib/import/creator-csv"
export function GET() {
  const csv = `\uFEFF${CREATOR_CSV_HEADERS.join(",")}\r\n`
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=creator-import-template.csv" } })
}
