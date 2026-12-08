function bufferToHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function computeAdminToken(): Promise<string> {
  const pin = process.env.ADMIN_PIN;
  const secret = process.env.ADMIN_SECRET ?? "pm-dev-do-not-use-in-prod";
  if (process.env.NODE_ENV === "production") {
    if (!pin) {
      throw new Error("ADMIN_PIN must be set in production");
    }
    if (!secret || secret === "pm-dev-do-not-use-in-prod") {
      throw new Error("ADMIN_SECRET must be set to a secure value in production");
    }
  }
  const resolvedPin = pin ?? "1234";
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  // Include 8-hour epoch so token expires criptograficamente mesmo se o cookie vazar
  const epoch8h = Math.floor(Date.now() / (1000 * 60 * 60 * 8));
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`${resolvedPin}:${epoch8h}`));
  return bufferToHex(sig);
}

export async function verifyAdminCookie(value: string | undefined): Promise<boolean> {
  if (!value) return false;
  try {
    const expected = await computeAdminToken();
    if (value.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < value.length; i++) {
      diff |= value.charCodeAt(i) ^ expected.charCodeAt(i);
    }
    return diff === 0;
  } catch {
    return false;
  }
}
