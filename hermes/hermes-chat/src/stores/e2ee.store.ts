import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import {
  generateKeyPair, exportPublicKey, exportPrivateKey,
  importPrivateKey, importPublicKey,
  deriveSharedKey, encryptMessage, decryptMessage, isEncrypted,
  generateGroupKey, exportGroupKey, importGroupKey,
  type KeyPair,
} from '@/utils/crypto'
import { apiClient } from '@/services/api-client'

const PRIV_KEY_STORAGE = 'hermes_e2ee_priv'
const GROUP_KEY_PREFIX = 'hermes_e2ee_gk_'
const INIT_TIMEOUT_MS = 8000

// Module-level init promise — resolves when E2EE is ready
let _initResolvers: Array<() => void> = []
let _initRejectors: Array<(e: Error) => void> = []
let _initialized = false

export function waitForE2EEInit(timeoutMs = INIT_TIMEOUT_MS): Promise<void> {
  if (_initialized) return Promise.resolve()
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      _initResolvers = _initResolvers.filter(r => r !== resolve)
      _initRejectors = _initRejectors.filter(r => r !== reject)
      reject(new Error('E2EE init timeout'))
    }, timeoutMs)
    const wrappedResolve = () => { clearTimeout(timer); resolve() }
    const wrappedReject = (e: Error) => { clearTimeout(timer); reject(e) }
    _initResolvers.push(wrappedResolve)
    _initRejectors.push(wrappedReject)
  })
}

function _resolveInit() {
  _initialized = true
  const resolvers = [..._initResolvers]
  _initResolvers = []
  _initRejectors = []
  resolvers.forEach(r => r())
}

interface E2EEStore {
  keyPair: KeyPair | null
  sharedKeyCache: Map<number, CryptoKey>
  groupKeyCache: Map<number, CryptoKey>
  initialized: boolean
  error: string | null

  init: () => Promise<void>
  encryptForUser: (userId: number, plaintext: string) => Promise<string>
  decryptFromUser: (userId: number, ciphertext: string) => Promise<string>
  encryptForGroup: (groupId: number, plaintext: string) => Promise<string>
  decryptFromGroup: (groupId: number, ciphertext: string) => Promise<string>
  ensureGroupKey: (groupId: number) => Promise<CryptoKey>
  getOrFetchSharedKey: (userId: number) => Promise<CryptoKey | null>
}

export const useE2EEStore = create<E2EEStore>()(
  immer((set, get) => ({
    keyPair: null,
    sharedKeyCache: new Map(),
    groupKeyCache: new Map(),
    initialized: false,
    error: null,

    init: async () => {
      // Prevent duplicate init
      if (_initialized && get().initialized) return

      try {
        let keyPair: KeyPair
        const stored = localStorage.getItem(PRIV_KEY_STORAGE)
        if (stored) {
          const { pub, priv } = JSON.parse(stored)
          const publicKey = await importPublicKey(pub)
          const privateKey = await importPrivateKey(priv)
          keyPair = { publicKey, privateKey }
        } else {
          keyPair = await generateKeyPair()
          const pub = await exportPublicKey(keyPair.publicKey)
          const priv = await exportPrivateKey(keyPair.privateKey)
          localStorage.setItem(PRIV_KEY_STORAGE, JSON.stringify({ pub, priv }))
        }

        // Always upload public key so peers can encrypt to us
        const pubB64 = await exportPublicKey(keyPair.publicKey)
        try {
          await apiClient.post('/auth/keys', { publicKey: pubB64 })
        } catch {
          // Non-fatal — app still works, but others can't initiate new E2EE sessions to us
        }

        set(s => {
          s.keyPair = keyPair
          s.initialized = true
          s.error = null
        })

        _resolveInit()
      } catch (err) {
        const msg = String(err)
        set(s => { s.error = msg; s.initialized = false })
        // Do NOT reject init waiters — let them time out so messages still flow (as plaintext)
      }
    },

    getOrFetchSharedKey: async (userId: number): Promise<CryptoKey | null> => {
      const { keyPair, sharedKeyCache } = get()
      if (!keyPair) return null

      if (sharedKeyCache.has(userId)) return sharedKeyCache.get(userId)!

      try {
        const resp = await apiClient.get<{ publicKey: string }>(`/auth/keys/${userId}`)
        const theirPublic = await importPublicKey(resp.publicKey)
        const sharedKey = await deriveSharedKey(keyPair.privateKey, theirPublic)
        set(s => { s.sharedKeyCache.set(userId, sharedKey) })
        return sharedKey
      } catch {
        return null
      }
    },

    encryptForUser: async (userId: number, plaintext: string): Promise<string> => {
      // Wait for E2EE init (with timeout) before attempting encryption
      try {
        await waitForE2EEInit(INIT_TIMEOUT_MS)
      } catch {
        // Init timed out — send plaintext rather than block UX
        return plaintext
      }
      try {
        const key = await get().getOrFetchSharedKey(userId)
        if (!key) return plaintext
        return await encryptMessage(key, plaintext)
      } catch {
        return plaintext
      }
    },

    decryptFromUser: async (userId: number, ciphertext: string): Promise<string> => {
      if (!isEncrypted(ciphertext)) return ciphertext
      // Wait for E2EE init — critical to avoid showing raw ciphertext to user
      try {
        await waitForE2EEInit(INIT_TIMEOUT_MS)
      } catch {
        // Init timed out — return placeholder rather than raw ciphertext
        return '[Decryption failed — E2EE not ready]'
      }
      try {
        const key = await get().getOrFetchSharedKey(userId)
        if (!key) return '[Decryption failed — key unavailable]'
        return await decryptMessage(key, ciphertext)
      } catch {
        return '[Decryption failed]'
      }
    },

    ensureGroupKey: async (groupId: number): Promise<CryptoKey> => {
      const { groupKeyCache } = get()
      if (groupKeyCache.has(groupId)) return groupKeyCache.get(groupId)!

      const storageKey = GROUP_KEY_PREFIX + groupId
      const stored = localStorage.getItem(storageKey)
      if (stored) {
        const key = await importGroupKey(stored)
        set(s => { s.groupKeyCache.set(groupId, key) })
        return key
      }

      const key = await generateGroupKey()
      const exported = await exportGroupKey(key)
      localStorage.setItem(storageKey, exported)
      set(s => { s.groupKeyCache.set(groupId, key) })
      return key
    },

    encryptForGroup: async (groupId: number, plaintext: string): Promise<string> => {
      try {
        const key = await get().ensureGroupKey(groupId)
        return await encryptMessage(key, plaintext)
      } catch {
        return plaintext
      }
    },

    decryptFromGroup: async (groupId: number, ciphertext: string): Promise<string> => {
      if (!isEncrypted(ciphertext)) return ciphertext
      try {
        const key = await get().ensureGroupKey(groupId)
        return await decryptMessage(key, ciphertext)
      } catch {
        return ciphertext
      }
    },
  })),
)