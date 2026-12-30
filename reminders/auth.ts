/** Checks who is asking. Sign-in is Firebase's, shared with InternshipsHub, and its tokens can be checked with Google's public keys alone. */
const PROJECT = "internshipshub-in";
const KEYS = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
export type Person = { uid: string; email: string; verified: boolean };
type Jwk = JsonWebKey & { kid: string };

let cache: { keys: Jwk[]; until: number } | null = null;
async function googleKeys(): Promise<Jwk[]> {
  if (cache && cache.until > Date.now()) return cache.keys;
  const res = await fetch(KEYS);
  if (!res.ok) throw new Error("Could not load sign-in keys");
  const { keys } = (await res.json()) as { keys: Jwk[] };
  cache = { keys, until: Date.now() + Number(/max-age=(\d+)/.exec(res.headers.get("cache-control") || "")?.[1] || 3600) * 1000 };
  return keys;
}

const bytes = (v: string) => Uint8Array.from(atob(v.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const read = (v: string) => JSON.parse(new TextDecoder().decode(bytes(v)));

export async function whoIs(request: Request): Promise<Person | null> {
  const token = /^Bearer (\S+)$/.exec(request.headers.get("authorization") || "")?.[1];
  const [head, body, signature] = token?.split(".") || [];
  if (!signature) return null;
  let alg: string, kid: string, claims: Record<string, unknown>;
  try { ({ alg, kid } = read(head)); claims = read(body); } catch { return null; }
  if (alg !== "RS256") return null;
  const jwk = (await googleKeys()).find((k) => k.kid === kid);
  if (!jwk) return null;
  try {
    const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
    const key = await crypto.subtle.importKey("jwk", jwk, algorithm, false, ["verify"]);
    if (!(await crypto.subtle.verify(algorithm.name, key, bytes(signature), new TextEncoder().encode(`${head}.${body}`)))) return null;
  } catch { return null; }
  const now = Date.now() / 1000;
  if (claims.aud !== PROJECT || claims.iss !== `https://securetoken.google.com/${PROJECT}` || !claims.sub || Number(claims.exp) <= now || Number(claims.iat) > now + 60) return null;
  return { uid: String(claims.sub), email: String(claims.email || "").toLowerCase(), verified: claims.email_verified === true };
}
