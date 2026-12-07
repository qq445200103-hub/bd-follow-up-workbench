export type FollowupBucket = "overdue" | "today" | "future"

function shanghaiDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

export function classifyFollowup(dueAt: Date, now = new Date()): FollowupBucket {
  const due = shanghaiDay(dueAt)
  const current = shanghaiDay(now)
  if (due < current) return "overdue"
  if (due === current) return "today"
  return "future"
}

export function isWithinNextDays(dueAt: Date, now = new Date(), days = 3): boolean {
  const dayNumber = (date: Date) => {
    const [year, month, day] = shanghaiDay(date).split("-").map(Number)
    return Date.UTC(year, month - 1, day) / 86400000
  }
  const difference = dayNumber(dueAt) - dayNumber(now)
  return difference >= 1 && difference <= days
}
