import NextAuth, { NextAuthOptions } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { REST_API_URL } from "@/lib/config";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials: any) {
        try {
          const identifier = String(credentials.email || credentials.username || credentials.userLoginId || "").trim();
          const email = credentials.email || (identifier.includes("@") ? identifier : "");
          const username = credentials.username || identifier;
          const userLoginId = credentials.userLoginId || username || identifier;
          const firstName = credentials.firstName || "";
          const lastName = credentials.lastName || "";
          const password = credentials.password;

          // Attempt REST API login against authoritative backend
          try {
            const res = await fetch(`${REST_API_URL}/auth/login`, {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({
                username,
                userLoginId,
                email,
                password,
                firstName,
                lastName,
              }),
            });
            const resData = await res.json().catch(() => null);
            const token = resData?.data?.access_token || resData?.access_token;
            if (res.ok || resData?.statusCode === 200 || !!token) {
              return {
                id: userLoginId || identifier,
                name: `${firstName} ${lastName}`.trim() || username || identifier,
                email: email || `${username || identifier}@example.com`,
                role: identifier.toLowerCase().includes("admin") ? "admin" : "user",
              } as any;
            }
          } catch (err) {
            console.warn("NextAuth remote login notice:", err);
          }

          return null;
        } catch (err: any) {
          throw new Error(err?.message || "Authentication error");
        }
      },
    }),
    GithubProvider({
      clientId: process.env.GITHUB_ID ?? "",
      clientSecret: process.env.GITHUB_SECRET ?? "",
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  callbacks: {
    async signIn() {
      return true;
    },
    async jwt({ token, user }: { token: any; user: any }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.iat = Math.floor(Date.now() / 1000);
      }
      
      const now = Math.floor(Date.now() / 1000);
      const tokenAge = now - ((token.iat as number) || now);
      const maxAge = 15 * 60;
      
      if (tokenAge > maxAge) {
        return {};
      }
      
      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      if (token && session.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 15 * 60,
    updateAge: 5 * 60,
  },
  jwt: {
    maxAge: 15 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: false,
};
