// E2EE using WebCrypto ECDH + AES-GCM

const ECDH_PARAMS: EcKeyGenParams = { name: 'ECDH', namedCurve: 'P-256' }
const AES_PARAMS = { name: 'AES-GCM', length: 256 }
const ENC_PREFIX = 'ENC_V1:'

export interface KeyPair {
  publicKey: CryptoKey
  privateKey: CryptoKey
}

export async function generateKeyPair(): Promise<KeyPair> {
  const kp = await crypto.subtle.generateKey(ECDH_PARAMS, true, ['deriveKey', 'deriveBits'])
  return { publicKey: kp.publicKey, privateKey: kp.privateKey }
}

export async function exportPublicKey(key: CryptoKey): Promise<string> {
  const jwk = await crypto.subtle.exportKey('jwk', key)
  return btoa(JSON.stringify(jwk))
}

export async function importPublicKey(b64: string): Promise<CryptoKey> {
  const jwk = JSON.parse(atob(b64))
  return crypto.subtle.importKey('jwk', jwk, ECDH_PARAMS, true, [])
}

export async function exportPrivateKey(key: CryptoKey): Promise<string> {
  const jwk = await crypto.subtle.exportKey('jwk', key)
  return btoa(JSON.stringify(jwk))
}

export async function importPrivateKey(b64: string): Promise<CryptoKey> {
  const jwk = JSON.parse(atob(b64))
  return crypto.subtle.importKey('jwk', jwk, ECDH_PARAMS, true, ['deriveKey', 'deriveBits'])
}

export async function deriveSharedKey(myPrivate: CryptoKey, theirPublic: CryptoKey): Promise<CryptoKey> {
  return crypto.subtle.deriveKey(
    { name: 'ECDH', public: theirPublic },
    myPrivate,
    AES_PARAMS,
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function encryptMessage(aesKey: CryptoKey, plaintext: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encoded = new TextEncoder().encode(plaintext)
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, encoded)
  const ivB64 = btoa(String.fromCharCode(...iv))
  const ctB64 = btoa(String.fromCharCode(...new Uint8Array(ciphertext)))
  return `${ENC_PREFIX}${ivB64}:${ctB64}`
}

export async function decryptMessage(aesKey: CryptoKey, encrypted: string): Promise<string> {
  if (!encrypted.startsWith(ENC_PREFIX)) return encrypted
  const rest = encrypted.slice(ENC_PREFIX.length)
  const colonIdx = rest.indexOf(':')
  if (colonIdx === -1) return encrypted
  const ivB64 = rest.slice(0, colonIdx)
  const ctB64 = rest.slice(colonIdx + 1)
  const iv = Uint8Array.from(atob(ivB64), c => c.charCodeAt(0))
  const ciphertext = Uint8Array.from(atob(ctB64), c => c.charCodeAt(0))
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, ciphertext)
    return new TextDecoder().decode(plain)
  } catch {
    return '[Decryption failed]'
  }
}

export function isEncrypted(content: string): boolean {
  return content.startsWith(ENC_PREFIX)
}

// Per-group symmetric key management
export async function generateGroupKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(AES_PARAMS, true, ['encrypt', 'decrypt'])
}

export async function exportGroupKey(key: CryptoKey): Promise<string> {
  const raw = await crypto.subtle.exportKey('raw', key)
  return btoa(String.fromCharCode(...new Uint8Array(raw)))
}

export async function importGroupKey(b64: string): Promise<CryptoKey> {
  const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0))
  return crypto.subtle.importKey('raw', raw, AES_PARAMS, true, ['encrypt', 'decrypt'])
}