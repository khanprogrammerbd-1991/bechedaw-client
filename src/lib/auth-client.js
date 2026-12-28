import { createAuthClient } from "better-auth/react";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
// Better Auth expects the backend root URL (without trailing /api)
const authBaseUrl = apiUrl.replace(/\/api\/?$/, "");

export const authClient = createAuthClient({
  baseURL: authBaseUrl,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;
