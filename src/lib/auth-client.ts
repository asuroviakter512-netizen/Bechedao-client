
import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const authURL =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.trim() ||
  (typeof window !== "undefined"
    ? window.location.origin
    : "http://localhost:3000");

export const authClient = createAuthClient({
  baseURL: authURL,
  plugins: [jwtClient()],
});
