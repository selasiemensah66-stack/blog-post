import { ok, error } from "../lib/response.mjs";

export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const token = body.token;
    if (!token) return error(400, "token is required");

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": process.env.CORS_ORIGIN || "*",
        "Access-Control-Allow-Credentials": "true",
        "Set-Cookie": "oswald_token=" + token + "; Domain=.oswaldmens.com; Path=/; Secure; SameSite=Lax; Max-Age=604800",
      },
      body: JSON.stringify({ message: "Cookie set" }),
    };
  } catch (err) {
    console.error("setSessionCookie error:", err);
    return error(500, err.message || "Failed to set cookie");
  }
};