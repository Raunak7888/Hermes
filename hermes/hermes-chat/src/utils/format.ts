export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map(w => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('')
}

export function generateTempId(): number {
  return Date.now() + Math.floor(Math.random() * 1000)
}

export function makeConversationId(partnerId: number, isGroup: boolean): string {
  return isGroup ? `group_${partnerId}` : `user_${partnerId}`
}

export function parseConversationId(id: string): { partnerId: number; isGroup: boolean } {
  const isGroup = id.startsWith('group_')
  const partnerId = parseInt(id.replace(/^(user_|group_)/, ''), 10)
  return { partnerId, isGroup }
}

export function truncate(str: string, max: number): string {
  if (str.length <= max) return str
  return `${str.slice(0, max)}…`
}

export function sanitizeInput(input: string): string {
  return input.replace(/<[^>]*>/g, '').trim()
}

export function extractImageFromBase64(dataUrl: string): string {
  if (dataUrl.startsWith('data:')) {
    const parts = dataUrl.split(',')
    return parts[1] ?? dataUrl
  }
  return dataUrl
}

export function base64ToDataUrl(base64: string, mimeType: string): string {
  if (base64.startsWith('data:')) return base64
  return `data:${mimeType};base64,${base64}`
}

// Color from string (for avatars)
const AVATAR_COLORS = [
  '#0070f3', '#7928ca', '#ff0080', '#50e3c2',
  '#f5a623', '#3ecf8e', '#f44336', '#00adb5',
]
export function colorFromString(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}