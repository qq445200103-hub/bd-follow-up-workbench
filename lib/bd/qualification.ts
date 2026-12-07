export type FollowupSuggestion = { action: "contacted"; days: 3 | 7 } | { action: "paused"; days: null }

export function nextFollowupSuggestion(outboundContactCount: number): FollowupSuggestion {
  if (outboundContactCount <= 0) return { action: "contacted", days: 3 }
  if (outboundContactCount === 1) return { action: "contacted", days: 7 }
  return { action: "paused", days: null }
}

export function addCalendarDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}
