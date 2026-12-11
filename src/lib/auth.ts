import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";

/**
 * Single-admin credentials auth.
 * Set ADMIN_EMAIL + ADMIN_PASSWORD in .env.local (a bcrypt hash is also
 * accepted for ADMIN_PASSWORD). Session is JWT, 12h.
 */

const credsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

async function verifyPassword(candidate: string, stored: string): Promise<boolean> {
  if (stored.startsWith("$2")) return compare(candidate, stored);
  // plain env password — constant-time-ish compare
  if (candidate.length !== stored.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i++) {
    diff |= candidate.charCodeAt(i) ^ stored.charCodeAt(i);
  }
  return diff === 0;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt", maxAge: 12 * 60 * 60 },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase();
        const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@abbycakes.ng").toLowerCase();
        const adminPassword = process.env.ADMIN_PASSWORD ?? "";
        if (!adminPassword || email !== adminEmail) return null;
        if (!(await verifyPassword(parsed.data.password, adminPassword))) return null;

        return { id: "admin", name: "Abby Admin", email: adminEmail };
      },
    }),
  ],
});
