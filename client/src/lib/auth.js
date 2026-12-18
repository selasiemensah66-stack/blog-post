import { signIn, signOut, signUp, confirmSignUp, resendSignUpCode, getCurrentUser, fetchAuthSession } from "aws-amplify/auth";

// ---- shared cookie storage (Domain=.oswaldmens.com) ----
const COOKIE_DOMAIN = ".oswaldmens.com";
function setCookie(name, value, days = 7) {
  const exp = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = name + "=" + encodeURIComponent(value) + "; path=/; domain=" + COOKIE_DOMAIN + "; expires=" + exp + "; secure; samesite=lax";
}
function getCookie(name) {
  const m = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[2]) : null;
}
function deleteCookie(name) {
  document.cookie = name + "=; path=/; domain=" + COOKIE_DOMAIN + "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
}

const TOKEN_COOKIE = "oswald_auth_tokens";

export async function syncTokensToCookie() {
  try {
    const session = await fetchAuthSession();
    const access = session.tokens?.accessToken?.toString();
    const id = session.tokens?.idToken?.toString();
    const refresh = session.tokens?.refreshToken?.toString();
    if (access && id) {
      setCookie(TOKEN_COOKIE, JSON.stringify({ access, id, refresh }));
    }
  } catch (e) { console.log("syncTokensToCookie:", e.message); }
}

export function restoreTokensFromCookie() {
  try {
    const raw = getCookie(TOKEN_COOKIE);
    if (!raw) return;
    const { access, id, refresh } = JSON.parse(raw);
    // Write into Amplify's localStorage keys (v6 uses these names)
    const prefix = "CognitoIdentityServiceProvider.";
    const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID;
    const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix) && k.endsWith(".accessToken"));
    let userId = keys.length ? keys[0].split(".")[1] : null;
    if (!userId) {
      // No existing user key — try to decode the id token to get the sub
      const payload = JSON.parse(atob(id.split(".")[1]));
      userId = payload.sub;
    }
    localStorage.setItem(prefix + clientId + "." + userId + ".accessToken", access);
    localStorage.setItem(prefix + clientId + "." + userId + ".idToken", id);
    if (refresh) localStorage.setItem(prefix + clientId + "." + userId + ".refreshToken", refresh);
    localStorage.setItem(prefix + clientId + ".LastAuthUser", userId);
  } catch (e) { console.log("restoreTokensFromCookie:", e.message); }
}

export function clearTokenCookie() { deleteCookie(TOKEN_COOKIE); }

// ---- existing helpers (unchanged) ----
export async function login(email, password) {
  const result = await signIn({ username: email, password });
  if (!result.isSignedIn && result.nextStep?.signInStep === "CONFIRM_SIGN_UP") {
    throw new Error("Please confirm your email first");
  }
  await syncTokensToCookie();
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
  await signOut();
  clearTokenCookie();
}

export async function getSessionUser() {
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
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/user/${base.userId}`, { headers: {} });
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