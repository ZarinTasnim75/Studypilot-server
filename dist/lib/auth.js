import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
// Connect to MongoDB
const client = new MongoClient(process.env.MONGODB_URI || "mongodb://localhost:27017/studypilot");
export const db = client.db();
export const auth = betterAuth({
    database: mongodbAdapter(db),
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
    trustedOrigins: [process.env.CLIENT_URL || "http://localhost:3000"],
});
