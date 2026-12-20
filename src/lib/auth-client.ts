
import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const authURL =
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  (process.env.NODE_ENV === "production"
    ? "https://bechedao-server-1.onrender.com/api/auth"
    : "http://localhost:5000/api/auth");

export const authClient = createAuthClient({
  baseURL: authURL,
  plugins: [jwtClient()],
});
