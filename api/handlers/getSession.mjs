import { ok, error } from "../lib/response.mjs";
import { verifyToken } from "../lib/auth.mjs";

export const handler = async (event) => {
  try {
    const cookies = event.cookies || [];
    let token = null;
    for (const c of cookies) {
      if (c.startsWith("oswald_token=")) { token = c.split("=")[1]; break; }
    }
    if (!token) {
      const header = event.headers?.cookie || event.headers?.Cookie || "";
      const m = header.match(/oswald_token=([^;]+)/);
      if (m) token = m[1];
    }
    if (!token) return error(401, "No session cookie");

    const payload = await verifyToken(token);
    const groups = payload["cognito:groups"] || [];
    return ok({
      userId: payload.sub,
      email: payload.email,
      username: payload.username || payload.email,
      isAdmin: Array.isArray(groups) && groups.includes("admin"),
    });
  } catch (err) {
    console.error("getSession error:", err);
    return error(401, err.message || "Invalid session");
  }
};