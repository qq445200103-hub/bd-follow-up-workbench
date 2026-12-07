export function textValue(form: FormData, key: string): string | null { const value = String(form.get(key) ?? "").trim(); return value || null }
export function numberValue(form: FormData, key: string): number | null { const raw = textValue(form, key); if (raw === null) return null; const value = Number(raw.replaceAll(",", "")); if (!Number.isFinite(value) || value < 0) throw new Error(`${key} 必须是非负数字`); return value }
export function dateTimeValue(form: FormData, key: string): string | null { const raw = textValue(form, key); if (!raw) return null; const value = new Date(raw); if (Number.isNaN(value.getTime())) throw new Error(`${key} 日期无效`); return value.toISOString() }
export function newId(prefix: string): string { return `${prefix}_${crypto.randomUUID()}` }
