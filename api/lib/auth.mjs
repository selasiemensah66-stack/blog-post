import { CognitoJwtVerifier } from "aws-jwt-verify";

let verifier = null;
const getVerifier = () => {
  if (!verifier) {
    verifier = CognitoJwtVerifier.create({
      userPoolId: process.env.COGNITO_USER_POOL_ID,
      tokenUse: "access",
      clientId: process.env.COGNITO_CLIENT_ID,
    });
  }
  return verifier;
};

export const verifyToken = async (token) => {
  return await getVerifier().verify(token);
};

const getTokenFromEvent = (event) => {
  // 1. Cookie first (shared across subdomains)
  const cookies = event.cookies || [];
  for (const c of cookies) {
    if (c.startsWith("oswald_token=")) return c.split("=")[1];
  }
  const cookieHeader = event.headers?.cookie || event.headers?.Cookie || "";
  const m = cookieHeader.match(/oswald_token=([^;]+)/);
  if (m) return m[1];

  // 2. Fallback to Authorization header
  const header = event.headers?.authorization || event.headers?.Authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
};

export const requireAuth = async (event) => {
  const token = getTokenFromEvent(event);
  if (!token) {
    const e = new Error("Missing Authorization header or cookie");
    e.statusCode = 401;
    throw e;
  }
  const payload = await getVerifier().verify(token);
  const groups = payload["cognito:groups"] || [];
  return {
    sub: payload.sub,
    email: payload.email,
    isAdmin: Array.isArray(groups) && groups.includes("admin"),
  };
};