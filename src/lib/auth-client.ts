
import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const authURL =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.BETTER_AUTH_URL || "http://localhost:3000";

export const authClient = createAuthClient({
  baseURL: authURL,
  plugins: [jwtClient()],
});
