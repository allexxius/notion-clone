function bytesToBase64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}

function base64ToBytes(value) {
  const binary = atob(value)
  return Uint8Array.from(binary, character => character.charCodeAt(0))
}

export function newSalt() {
  return bytesToBase64(crypto.getRandomValues(new Uint8Array(16)))
}

export async function hashPassword(passwordValue, saltValue) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(passwordValue), 'PBKDF2', false, ['deriveBits'])
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: base64ToBytes(saltValue), iterations: 150000, hash: 'SHA-256' },
    key,
    256
  )
  return bytesToBase64(derived)
}
