import { ok } from "../lib/response.mjs";

export const handler = async () => {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": process.env.CORS_ORIGIN || "*",
      "Access-Control-Allow-Credentials": "true",
      "Set-Cookie": "oswald_token=; Domain=.oswaldmens.com; Path=/; Secure; SameSite=Lax; Max-Age=0",
    },
    body: JSON.stringify({ message: "Cookie cleared" }),
  };
};