import { signIn, signOut, signUp, confirmSignUp, resendSignUpCode, getCurrentUser, fetchAuthSession } from "aws-amplify/auth";

const API = import.meta.env.VITE_API_URL;

export function getCookieToken() {
  const m = document.cookie.match(/(^| )oswald_token=([^;]+)/);
  return m ? decodeURIComponent(m[2]) : null;
}

export async function login(email, password) {
  const result = await signIn({ username: email, password });
  if (!result.isSignedIn && result.nextStep?.signInStep === "CONFIRM_SIGN_UP") {
    throw new Error("Please confirm your email first");
  }
  // Push token to shared cookie on .oswaldmens.com
  try {
    const session = await fetchAuthSession();
    const token = session.tokens?.accessToken?.toString();
    if (token) {
      await fetch(`${API}/api/auth/set-cookie`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
        credentials: "include",
      });
    }
  } catch (e) { console.log("set-cookie:", e.message); }
  return result;
}

export async function register(email, password, username) {
  return await signUp({
    username: email,
    password,
    options: { userAttributes: { email, name: username } },
  });
}

export async function confirmCode(email, code) {
  return await confirmSignUp({ username: email, confirmationCode: code });
}

export async function logout() {
  try { await signOut(); } catch (e) { console.log(e.message); }
  try {
    await fetch(`${API}/api/auth/clear-cookie`, { method: "POST", credentials: "include" });
  } catch (e) { console.log(e.message); }
}

export async function getSessionUser() {
  // 1. Try cookie-based session first (works on any subdomain)
  try {
    const res = await fetch(`${API}/api/auth/session`, { credentials: "include" });
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch {}

  // 2. Fallback to Amplify (works on the origin where signIn happened)
  try {
    const user = await getCurrentUser();
    const session = await fetchAuthSession();
    const groups = session.tokens?.accessToken?.payload?.["cognito:groups"] || [];
    const base = {
      userId: user.userId,
      email: user.signInDetails?.loginId || user.username,
      username: user.username,
      isAdmin: Array.isArray(groups) && groups.includes("admin"),
    };
    try {
      const res = await fetch(`${API}/api/user/${base.userId}`, { headers: {} });
      if (res.ok) {
        const dbUser = await res.json();
        return { ...dbUser, ...base, isAdmin: base.isAdmin };
      }
    } catch {}
    return base;
  } catch {
    return null;
  }
}

export async function resendCode(email) {
  return await resendSignUpCode({ username: email });
}