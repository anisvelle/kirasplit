// Minimal CBOR reader: enough for WebAuthn attestation objects and COSE keys.
export function decode(buf, offset = 0) {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let pos = offset;
  function item(depth) {
    if (depth > 8) throw new Error('CBOR too deep');
    const ib = buf[pos++];
    const major = ib >> 5, info = ib & 31;
    let n;
    if (info < 24) n = info;
    else if (info === 24) n = buf[pos++];
    else if (info === 25) { n = view.getUint16(pos); pos += 2; }
    else if (info === 26) { n = view.getUint32(pos); pos += 4; }
    else if (info === 27) { n = Number(view.getBigUint64(pos)); pos += 8; }
    else if (major === 7 && info !== 31) n = 0;
    else throw new Error('Unsupported CBOR');
    switch (major) {
      case 0: return n;
      case 1: return -1 - n;
      case 2: { const v = buf.slice(pos, pos + n); pos += n; return v; }
      case 3: { const v = new TextDecoder().decode(buf.subarray(pos, pos + n)); pos += n; return v; }
      case 4: return Array.from({ length: n }, () => item(depth + 1));
      case 5: { const m = new Map(); for (let i = 0; i < n; i++) { const k = item(depth + 1); m.set(k, item(depth + 1)); } return m; }
      case 7: return info === 20 ? false : info === 21 ? true : info === 22 ? null : undefined;
      default: throw new Error('Unsupported CBOR type');
    }
  }
  const value = item(0);
  return { value, end: pos };
}
