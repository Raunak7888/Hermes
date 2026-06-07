import { ALLOWED_IMAGE_TYPES, FILE_MAX_BYTES, FILE_MAX_MB } from '@/constants/app'

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `File type not supported. Use: ${ALLOWED_IMAGE_TYPES.map(t => t.split('/')[1]).join(', ')}`
  }
  if (file.size > FILE_MAX_BYTES) {
    return `File too large. Max size: ${FILE_MAX_MB} MB`
  }
  return null
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

export function createObjectURL(file: File): string {
  return URL.createObjectURL(file)
}

export function revokeObjectURL(url: string) {
  URL.revokeObjectURL(url)
}
