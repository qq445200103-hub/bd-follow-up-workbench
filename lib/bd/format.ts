export function formatNumber(value: number | null | undefined): string { return value == null ? "—" : value.toLocaleString("zh-CN") }
export function formatMoneyFen(value: number | null | undefined): string { return value == null ? "—" : `¥${(value / 100).toLocaleString("zh-CN", { maximumFractionDigits: 2 })}` }
export function formatPercentBps(value: number | null | undefined): string { return value == null ? "—" : `${(value / 100).toFixed(value % 100 ? 2 : 0)}%` }
export function formatDateTime(value: string | null | undefined): string { return value ? new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—" }
