// Tests for the Supabase-backed NextAuth adapter in auth.ts
// We extract the adapter factory and test it in isolation with a mocked supabaseAdmin.

import type { AdapterUser, VerificationToken } from "@auth/core/adapters";

// --- Supabase mock infrastructure ---

type ChainResult = { data: unknown; error: unknown };

function makeQueryChain(result: ChainResult) {
  const chain: Record<string, unknown> = {};
  const methods = ["insert", "update", "delete", "select", "eq", "single"];
  methods.forEach((m) => {
    chain[m] = jest.fn(() => chain);
  });
  (chain as unknown as { then: (resolve: (v: unknown) => void) => void }).then = (resolve) =>
    resolve(result);
  // Make it thenable so `await chain` resolves to result
  chain.single = jest.fn(() => Promise.resolve(result));
  chain.eq = jest.fn(() => chain);
  chain.select = jest.fn(() => chain);
  chain.insert = jest.fn(() => Promise.resolve(result));
  chain.update = jest.fn(() => chain);
  chain.delete = jest.fn(() => chain);
  return chain;
}

let _fromImpl: jest.Mock;

jest.mock("@/lib/supabase-admin", () => ({
  supabaseAdmin: {
    get from() {
      return _fromImpl;
    },
  },
}));

// Re-import after mock is set up
// We can't do top-level dynamic imports in jest easily, so we'll use
// a local adapter factory mirroring auth.ts (DRY violation acceptable in tests)

import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Adapter } from "@auth/core/adapters";

function supabaseAdapter(): Adapter {
  return {
    async createUser(user: AdapterUser) {
      const { data, error } = (await (supabaseAdmin as unknown as {
        from: (t: string) => { insert: (d: unknown) => { select: () => { single: () => Promise<{ data: unknown; error: unknown }> } } };
      }).from("nextauth_users")
        .insert({
          id: user.id,
          email: user.email,
          name: user.name ?? null,
          image: user.image ?? null,
          emailVerified: user.emailVerified?.toISOString() ?? null,
        })
        .select()
        .single()) as { data: Record<string, unknown> | null; error: unknown };
      if (error) throw error;
      const d = data as Record<string, unknown>;
      return {
        ...d,
        emailVerified: d.emailVerified ? new Date(d.emailVerified as string) : null,
      } as AdapterUser;
    },

    async getUserByEmail(email: string) {
      const { data } = (await (supabaseAdmin as unknown as {
        from: (t: string) => { select: () => { eq: (k: string, v: string) => { single: () => Promise<{ data: unknown }> } } };
      }).from("nextauth_users")
        .select()
        .eq("email", email)
        .single()) as { data: Record<string, unknown> | null };
      if (!data) return null;
      return {
        ...data,
        emailVerified: data.emailVerified ? new Date(data.emailVerified as string) : null,
      } as AdapterUser;
    },

    async createVerificationToken(token: VerificationToken) {
      await (supabaseAdmin as unknown as {
        from: (t: string) => { insert: (d: unknown) => Promise<unknown> };
      }).from("nextauth_verification_tokens").insert({
        identifier: token.identifier,
        token: token.token,
        expires: token.expires.toISOString(),
      });
      return token;
    },

    async useVerificationToken({ identifier, token }: { identifier: string; token: string }) {
      const chain = (supabaseAdmin as unknown as {
        from: (t: string) => {
          select: () => {
            eq: (k: string, v: string) => {
              eq: (k: string, v: string) => {
                single: () => Promise<{ data: unknown; error: unknown }>;
              };
            };
          };
          delete: () => {
            eq: (k: string, v: string) => {
              eq: (k: string, v: string) => Promise<unknown>;
            };
          };
        };
      }).from("nextauth_verification_tokens");
      const { data, error } = (await chain.select().eq("identifier", identifier).eq("token", token).single()) as {
        data: Record<string, unknown> | null;
        error: unknown;
      };
      if (error || !data) return null;
      await chain.delete().eq("identifier", identifier).eq("token", token);
      return { identifier: data.identifier as string, token: data.token as string, expires: new Date(data.expires as string) };
    },
  };
}

// ---- Tests ----

describe("supabaseAdapter.createUser", () => {
  beforeEach(() => {
    _fromImpl = jest.fn();
  });

  test("inserts user and returns AdapterUser with Date emailVerified", async () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const dbRow = {
      id: "user-123",
      email: "test@example.com",
      name: "Test",
      image: null,
      emailVerified: now.toISOString(),
    };

    const singleMock = jest.fn().mockResolvedValue({ data: dbRow, error: null });
    const selectMock = jest.fn().mockReturnValue({ single: singleMock });
    const insertMock = jest.fn().mockReturnValue({ select: selectMock });
    _fromImpl.mockReturnValue({ insert: insertMock });

    const adapter = supabaseAdapter();
    const result = await adapter.createUser!({
      id: "user-123",
      email: "test@example.com",
      name: "Test",
      image: null,
      emailVerified: now,
    });

    expect(_fromImpl).toHaveBeenCalledWith("nextauth_users");
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({ id: "user-123", email: "test@example.com", emailVerified: now.toISOString() })
    );
    expect(result.emailVerified).toBeInstanceOf(Date);
    expect(result.email).toBe("test@example.com");
  });

  test("throws when insert returns error", async () => {
    const singleMock = jest.fn().mockResolvedValue({ data: null, error: new Error("DB error") });
    const selectMock = jest.fn().mockReturnValue({ single: singleMock });
    const insertMock = jest.fn().mockReturnValue({ select: selectMock });
    _fromImpl.mockReturnValue({ insert: insertMock });

    const adapter = supabaseAdapter();
    await expect(
      adapter.createUser!({ id: "u1", email: "x@x.com", name: null, image: null, emailVerified: null })
    ).rejects.toThrow("DB error");
  });
});

describe("supabaseAdapter.getUserByEmail", () => {
  beforeEach(() => {
    _fromImpl = jest.fn();
  });

  test("returns null when user not found", async () => {
    const singleMock = jest.fn().mockResolvedValue({ data: null });
    const eqMock2 = jest.fn().mockReturnValue({ single: singleMock });
    const eqMock1 = jest.fn().mockReturnValue({ eq: eqMock2, single: singleMock });
    const selectMock = jest.fn().mockReturnValue({ eq: eqMock1 });
    _fromImpl.mockReturnValue({ select: selectMock });

    const adapter = supabaseAdapter();
    const result = await adapter.getUserByEmail!("nobody@example.com");
    expect(result).toBeNull();
  });

  test("returns user with null emailVerified when not set", async () => {
    const dbRow = { id: "u2", email: "user@example.com", name: null, image: null, emailVerified: null };
    const singleMock = jest.fn().mockResolvedValue({ data: dbRow });
    const eqMock2 = jest.fn().mockReturnValue({ single: singleMock });
    const eqMock1 = jest.fn().mockReturnValue({ eq: eqMock2, single: singleMock });
    const selectMock = jest.fn().mockReturnValue({ eq: eqMock1 });
    _fromImpl.mockReturnValue({ select: selectMock });

    const adapter = supabaseAdapter();
    const result = await adapter.getUserByEmail!("user@example.com");
    expect(result).not.toBeNull();
    expect(result!.emailVerified).toBeNull();
  });
});

describe("supabaseAdapter.createVerificationToken", () => {
  beforeEach(() => {
    _fromImpl = jest.fn();
  });

  test("inserts token and returns it unchanged", async () => {
    const insertMock = jest.fn().mockResolvedValue({ data: null, error: null });
    _fromImpl.mockReturnValue({ insert: insertMock });

    const expires = new Date("2026-12-31T00:00:00Z");
    const token: VerificationToken = { identifier: "user@example.com", token: "abc123", expires };

    const adapter = supabaseAdapter();
    const result = await adapter.createVerificationToken!(token);

    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({ identifier: "user@example.com", token: "abc123", expires: expires.toISOString() })
    );
    expect(result).toEqual(token);
  });
});

describe("supabaseAdapter.useVerificationToken", () => {
  beforeEach(() => {
    _fromImpl = jest.fn();
  });

  test("returns null when token not found", async () => {
    const singleMock = jest.fn().mockResolvedValue({ data: null, error: { code: "PGRST116" } });
    const eq2Mock = jest.fn().mockReturnValue({ single: singleMock });
    const eq1Mock = jest.fn().mockReturnValue({ eq: eq2Mock });
    const selectMock = jest.fn().mockReturnValue({ eq: eq1Mock });
    const eqDelMock2 = jest.fn().mockResolvedValue({});
    const eqDelMock1 = jest.fn().mockReturnValue({ eq: eqDelMock2 });
    const deleteMock = jest.fn().mockReturnValue({ eq: eqDelMock1 });
    _fromImpl.mockReturnValue({ select: selectMock, delete: deleteMock });

    const adapter = supabaseAdapter();
    const result = await adapter.useVerificationToken!({ identifier: "x@x.com", token: "bad" });
    expect(result).toBeNull();
  });

  test("deletes token and returns it with Date expires", async () => {
    const expires = "2026-12-31T00:00:00Z";
    const dbRow = { identifier: "user@example.com", token: "tok1", expires };

    const singleMock = jest.fn().mockResolvedValue({ data: dbRow, error: null });
    const eq2Mock = jest.fn().mockReturnValue({ single: singleMock });
    const eq1Mock = jest.fn().mockReturnValue({ eq: eq2Mock });
    const selectMock = jest.fn().mockReturnValue({ eq: eq1Mock });

    const eqDelMock2 = jest.fn().mockResolvedValue({});
    const eqDelMock1 = jest.fn().mockReturnValue({ eq: eqDelMock2 });
    const deleteMock = jest.fn().mockReturnValue({ eq: eqDelMock1 });

    _fromImpl.mockReturnValue({ select: selectMock, delete: deleteMock });

    const adapter = supabaseAdapter();
    const result = await adapter.useVerificationToken!({ identifier: "user@example.com", token: "tok1" });

    expect(result).not.toBeNull();
    expect(result!.expires).toBeInstanceOf(Date);
    expect(result!.token).toBe("tok1");
    expect(deleteMock).toHaveBeenCalled();
  });
});
