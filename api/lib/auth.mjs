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

export const requireAuth = async (event) => {
  const header = event.headers?.authorization || event.headers?.Authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    const e = new Error("Missing Authorization header");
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