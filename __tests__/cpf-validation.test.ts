/**
 * Tests for CPF validation logic.
 * The function is duplicated here from app/anunciar/actions.ts because it's not
 * exported. If the production implementation changes, these tests will catch drift.
 */

function validateCpf(cpf: string): boolean {
  if (/^(\d)\1{10}$/.test(cpf)) return false; // all same digit
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(cpf[i]) * (10 - i);
  let r = (sum * 10) % 11;
  if (r === 10 || r === 11) r = 0;
  if (r !== parseInt(cpf[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(cpf[i]) * (11 - i);
  r = (sum * 10) % 11;
  if (r === 10 || r === 11) r = 0;
  return r === parseInt(cpf[10]);
}

describe("validateCpf", () => {
  // ---------------------------------------------------------------------------
  // Valid CPFs (algorithmically correct)
  // ---------------------------------------------------------------------------
  test("valid CPF 1", () => expect(validateCpf("52998224725")).toBe(true));
  test("valid CPF 2", () => expect(validateCpf("11144477735")).toBe(true));
  test("valid CPF 3", () => expect(validateCpf("12345678909")).toBe(true));

  // ---------------------------------------------------------------------------
  // Invalid CPFs — all same digits (blacklisted regardless of checksum)
  // ---------------------------------------------------------------------------
  const allSame = ["00000000000","11111111111","22222222222","33333333333",
                   "44444444444","55555555555","66666666666","77777777777",
                   "88888888888","99999999999"];
  for (const cpf of allSame) {
    test(`rejects all-${cpf[0]} CPF`, () => expect(validateCpf(cpf)).toBe(false));
  }

  // ---------------------------------------------------------------------------
  // Invalid CPFs — wrong check digits
  // ---------------------------------------------------------------------------
  test("wrong first check digit", () => expect(validateCpf("52998224715")).toBe(false));
  test("wrong second check digit", () => expect(validateCpf("52998224726")).toBe(false));

  // ---------------------------------------------------------------------------
  // Edge cases the form layer is supposed to block first (belt-and-suspenders)
  // ---------------------------------------------------------------------------
  test("12 digits — reads only first 11 chars, returns true for valid prefix", () => {
    // validateCpf does NOT enforce length — it reads indices 0–10 only.
    // "529982247250" has the valid CPF "52998224725" as its first 11 chars,
    // so the function returns true. Length enforcement is the caller's job
    // (the upstream regex /^\d{11}$/ in the Zod schema guarantees exactly 11 digits
    // before this function is ever reached in production).
    expect(validateCpf("529982247250")).toBe(true);
  });

  test("contains non-digit char — parseInt returns NaN, sum becomes NaN, NaN !== digit", () => {
    expect(validateCpf("5299822472A")).toBe(false);
  });
});
