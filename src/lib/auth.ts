import "dotenv/config";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

// 1. Check for both MONGODB_URI and DATABASE_URL
const mongoUri = process.env.MONGODB_URI || process.env.DATABASE_URL;

if (!mongoUri) {
  throw new Error("Please define MONGODB_URI or DATABASE_URL in your environment variables.");
}

// Connect to MongoDB
const client = new MongoClient(mongoUri);
export const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: process.env.BETTER_AUTH_URL, // e.g. https://studypilot-server-1.onrender.com
  trustedOrigins: [
    "https://studypilot-client-orpin.vercel.app",
    process.env.CLIENT_URL || "http://localhost:3000",
  ],
  advanced: {
    useSecureCookies: true, // Ensures HTTPS cookies in production
    defaultCookieAttributes: {
      sameSite: "none", // REQUIRED for cross-domain cookies between Vercel and Render
      secure: true,
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 Days session duration
    updateAge: 60 * 60 * 24, // Refresh session every 24 hours
  },
});