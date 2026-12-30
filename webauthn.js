// Passkey (WebAuthn) verification with no external libraries.
// Supports ES256 and RS256 credentials and "none" attestation, which is what browsers and phones use.
import { decode } from './cbor.js';
import { sha256, b64u, unb64u } from './http.js';

const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

export function parseClientData(b64, type, expectedChallengeB64, origin) {
  const raw = unb64u(b64);
  const cd = JSON.parse(new TextDecoder().decode(raw));
  if (cd.type !== type) throw new Error('Wrong ceremony type.');
  if (cd.challenge !== expectedChallengeB64) throw new Error('Challenge mismatch.');
  if (cd.origin !== origin) throw new Error('Origin mismatch.');
  return raw;
}

async function checkAuthData(authData, rpId) {
  if (authData.length < 37) throw new Error('Authenticator data too short.');
  if (!eq(authData.subarray(0, 32), await sha256(rpId))) throw new Error('Relying party mismatch.');
  const flags = authData[32];
  if (!(flags & 0x01)) throw new Error('User presence missing.');
  const counter = new DataView(authData.buffer, authData.byteOffset).getUint32(33);
  return { flags, counter };
}

function coseToJwk(cose) {
  const kty = cose.get(1), alg = cose.get(3);
  if (kty === 2 && alg === -7 && cose.get(-1) === 1) {
    return { alg, jwk: { kty: 'EC', crv: 'P-256', x: b64u(cose.get(-2)), y: b64u(cose.get(-3)), ext: true } };
  }
  if (kty === 3 && alg === -257) {
    return { alg, jwk: { kty: 'RSA', alg: 'RS256', n: b64u(cose.get(-1)), e: b64u(cose.get(-2)), ext: true } };
  }
  throw new Error('Unsupported key type. Use a different passkey provider.');
}

export async function verifyRegistration({ attestationObject, clientDataRaw, rpId }) {
  const { value: att } = decode(unb64u(attestationObject));
  const authData = att.get('authData');
  if (!(authData instanceof Uint8Array)) throw new Error('Bad attestation.');
  const { flags, counter } = await checkAuthData(authData, rpId);
  if (!(flags & 0x40)) throw new Error('No credential data.');
  let p = 37 + 16;                                   // skip rpIdHash/flags/counter and the AAGUID
  const len = (authData[p] << 8) | authData[p + 1]; p += 2;
  const credId = authData.slice(p, p + len); p += len;
  const { value: cose } = decode(authData, p);
  const { alg, jwk } = coseToJwk(cose);
  void clientDataRaw;
  return { id: b64u(credId), alg, jwk, counter };
}

function derToRaw(der, size) {
  let p = 2;
  if (der[1] & 0x80) p = 2 + (der[1] & 0x7f);
  const readInt = () => {
    if (der[p++] !== 0x02) throw new Error('Bad signature.');
    let l = der[p++]; let v = der.slice(p, p + l); p += l;
    while (v.length > size && v[0] === 0) v = v.slice(1);
    const out = new Uint8Array(size); out.set(v, size - v.length); return out;
  };
  const r = readInt(), s = readInt();
  const raw = new Uint8Array(size * 2); raw.set(r, 0); raw.set(s, size); return raw;
}

export async function verifyAssertion({ cred, authenticatorData, clientDataRaw, signature, rpId }) {
  const authData = unb64u(authenticatorData);
  const { counter } = await checkAuthData(authData, rpId);
  const clientHash = await sha256(clientDataRaw);
  const signed = new Uint8Array(authData.length + 32); signed.set(authData, 0); signed.set(clientHash, authData.length);
  const sig = unb64u(signature);
  let ok;
  if (cred.alg === -7) {
    const key = await crypto.subtle.importKey('jwk', cred.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, derToRaw(sig, 32), signed);
  } else {
    const key = await crypto.subtle.importKey('jwk', cred.jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, sig, signed);
  }
  if (!ok) throw new Error('Signature check failed.');
  if ((cred.counter > 0 || counter > 0) && counter <= cred.counter) throw new Error('Possible cloned passkey.');
  return { counter };
}
