// SQL migration — run in Supabase SQL editor before enabling auth:
//
// CREATE TABLE IF NOT EXISTS nextauth_users (
//   id TEXT PRIMARY KEY,
//   name TEXT,
//   email TEXT UNIQUE NOT NULL,
//   "emailVerified" TIMESTAMPTZ,
//   image TEXT,
//   created_at TIMESTAMPTZ DEFAULT NOW()
// );
//
// CREATE TABLE IF NOT EXISTS nextauth_verification_tokens (
//   identifier TEXT NOT NULL,
//   token TEXT NOT NULL,
//   expires TIMESTAMPTZ NOT NULL,
//   PRIMARY KEY (identifier, token)
// );

import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Adapter, AdapterUser } from "@auth/core/adapters";

function supabaseAdapter(): Adapter {
  return {
    async createUser(user: AdapterUser) {
      const { data, error } = await supabaseAdmin
        .from("nextauth_users")
        .insert({
          id: user.id,
          email: user.email,
          name: user.name ?? null,
          image: user.image ?? null,
          emailVerified: user.emailVerified?.toISOString() ?? null,
        })
        .select()
        .single();
      if (error) throw error;
      return {
        ...data,
        emailVerified: data.emailVerified ? new Date(data.emailVerified) : null,
      };
    },

    async getUser(id: string) {
      const { data } = await supabaseAdmin
        .from("nextauth_users")
        .select()
        .eq("id", id)
        .single();
      if (!data) return null;
      return { ...data, emailVerified: data.emailVerified ? new Date(data.emailVerified) : null };
    },

    async getUserByEmail(email: string) {
      const { data } = await supabaseAdmin
        .from("nextauth_users")
        .select()
        .eq("email", email)
        .single();
      if (!data) return null;
      return { ...data, emailVerified: data.emailVerified ? new Date(data.emailVerified) : null };
    },

    async updateUser(user: Partial<AdapterUser> & Pick<AdapterUser, "id">) {
      const { data, error } = await supabaseAdmin
        .from("nextauth_users")
        .update({
          name: user.name ?? null,
          email: user.email,
          image: user.image ?? null,
          emailVerified: user.emailVerified?.toISOString() ?? null,
        })
        .eq("id", user.id)
        .select()
        .single();
      if (error) throw error;
      return { ...data, emailVerified: data.emailVerified ? new Date(data.emailVerified) : null };
    },

    async createVerificationToken(token: { identifier: string; token: string; expires: Date }) {
      await supabaseAdmin.from("nextauth_verification_tokens").insert({
        identifier: token.identifier,
        token: token.token,
        expires: token.expires.toISOString(),
      });
      return token;
    },

    async useVerificationToken({ identifier, token }: { identifier: string; token: string }) {
      const { data, error } = await supabaseAdmin
        .from("nextauth_verification_tokens")
        .select()
        .eq("identifier", identifier)
        .eq("token", token)
        .single();

      if (error || !data) return null;

      await supabaseAdmin
        .from("nextauth_verification_tokens")
        .delete()
        .eq("identifier", identifier)
        .eq("token", token);

      return {
        identifier: data.identifier,
        token: data.token,
        expires: new Date(data.expires),
      };
    },
  };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: supabaseAdapter(),
  providers: [
    Resend({
      apiKey: process.env.AUTH_RESEND_KEY,
      from: process.env.EMAIL_FROM ?? "auth@pedalmarket.com.br",
    }),
  ],
  pages: {
    signIn: "/entrar",
  },
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (token.id) (session.user as typeof session.user & { id: string }).id = token.id as string;
      return session;
    },
  },
});
