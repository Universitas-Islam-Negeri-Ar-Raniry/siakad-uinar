import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { kirimResetPassword, kirimVerifikasiEmail } from "./email";
import { prismaAuth } from "./prisma";

/** Base path Better Auth; dikecualikan dari hook Keycloak di app.ts. */
export const AUTH_PENDAFTAR_PREFIX = "/api/auth";

const portalUrls = (process.env.PMB_PORTAL_URL ?? "http://localhost:5173")
   .split(",")
   .map((v) => v.trim())
   .filter(Boolean);

const googleAktif = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

const timestampFields = { createdAt: "create_at", updatedAt: "update_at" };

/** Akun calon mahasiswa PMB. Staf tetap memakai Keycloak. */
export const authPendaftar = betterAuth({
   appName: "PMB UIN Ar-Raniry",
   baseURL: process.env.BETTER_AUTH_URL,
   basePath: AUTH_PENDAFTAR_PREFIX,
   secret: process.env.BETTER_AUTH_SECRET,
   trustedOrigins: portalUrls,
   database: prismaAdapter(prismaAuth, { provider: "postgresql" }),
   advanced: {
      database: { generateId: "uuid" },
      cookiePrefix: "pmb",
   },
   user: {
      modelName: "auth_user",
      fields: { emailVerified: "email_verified", ...timestampFields },
   },
   session: {
      modelName: "auth_session",
      fields: {
         userId: "id_auth_user",
         expiresAt: "expires_at",
         ipAddress: "ip_address",
         userAgent: "user_agent",
         ...timestampFields,
      },
   },
   account: {
      modelName: "auth_account",
      fields: {
         userId: "id_auth_user",
         accountId: "account_id",
         providerId: "provider_id",
         accessToken: "access_token",
         refreshToken: "refresh_token",
         idToken: "id_token",
         accessTokenExpiresAt: "access_token_expires_at",
         refreshTokenExpiresAt: "refresh_token_expires_at",
         ...timestampFields,
      },
      // Email yang sama dari Google digabung ke akun email+password; Google sudah memverifikasi email.
      accountLinking: { enabled: true, trustedProviders: ["google"] },
   },
   verification: {
      modelName: "auth_verification",
      fields: { expiresAt: "expires_at", ...timestampFields },
   },
   emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
         await kirimResetPassword(user.email, user.name, url);
      },
   },
   emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 60 * 24,
      sendVerificationEmail: async ({ user, url }) => {
         await kirimVerifikasiEmail(user.email, user.name, url);
      },
   },
   socialProviders: googleAktif
      ? {
           google: {
              clientId: process.env.GOOGLE_CLIENT_ID as string,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
              prompt: "select_account",
           },
        }
      : undefined,
});
