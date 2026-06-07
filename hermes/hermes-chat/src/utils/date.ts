import { formatDistanceToNow, format, isToday, isYesterday, parseISO, isValid } from 'date-fns'

export function formatConvoTime(ts: string | undefined): string {
  if (!ts) return ''
  try {
    const date = parseISO(ts)
    if (!isValid(date)) return ''
    if (isToday(date)) return format(date, 'HH:mm')
    if (isYesterday(date)) return 'Yesterday'
    return format(date, 'dd/MM/yy')
  } catch {
    return ''
  }
}

export function formatMessageTime(ts: string): string {
  try {
    const date = parseISO(ts)
    if (!isValid(date)) return ''
    return format(date, 'HH:mm')
  } catch {
    return ''
  }
}

export function formatFullDate(ts: string): string {
  try {
    const date = parseISO(ts)
    if (!isValid(date)) return ts
    return format(date, 'MMMM d, yyyy')
  } catch {
    return ts
  }
}

export function formatRelativeTime(ts: string): string {
  try {
    const date = parseISO(ts)
    if (!isValid(date)) return ''
    return formatDistanceToNow(date, { addSuffix: true })
  } catch {
    return ''
  }
}

export function isSameDay(a: string, b: string): boolean {
  try {
    const da = parseISO(a)
    const db = parseISO(b)
    if (!isValid(da) || !isValid(db)) return false
    return format(da, 'yyyy-MM-dd') === format(db, 'yyyy-MM-dd')
  } catch {
    return false
  }
}

export function now(): string {
  return new Date().toISOString()
}

export function parseDate(ts: string): Date {
  try {
    const d = parseISO(ts)
    return isValid(d) ? d : new Date(ts)
  } catch {
    return new Date(ts)
  }
}
export function formatDateSeparator(ts: string): string {
  const d = parseDate(ts)
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return format(d, 'MMMM d, yyyy')
}
