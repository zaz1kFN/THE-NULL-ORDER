/* THE NULL ORDER — crypto core. Nothing here knows any answer. */
(function () {
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const norm = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
  async function pkey(phrase, salt, iter) {
    const base = await crypto.subtle.importKey('raw', enc.encode(phrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  }
  // blob = base64( iter u32be | salt16 | iv12 | ciphertext+tag )
  async function open(blob, phrase) {
    const raw = b64(blob);
    const iter = new DataView(raw.buffer).getUint32(0);
    const key = await pkey(phrase, raw.slice(4, 20), iter);
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(20, 32) }, key, raw.slice(32)));
  }
  async function tryLevel(blobs, phrase) {
    const p = norm(phrase);
    if (!p) return null;
    for (const b of blobs) {
      try { return JSON.parse(dec.decode(await open(b, p))); } catch (e) { /* wrong key */ }
    }
    return null;
  }
  async function openAsset(blob, keyB64) {
    const raw = b64(blob);
    const key = await crypto.subtle.importKey('raw', b64(keyB64), 'AES-GCM', false, ['decrypt']);
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12)));
  }
  window.NOCore = { norm, tryLevel, openAsset, ok: !!(window.crypto && crypto.subtle) };
})();
