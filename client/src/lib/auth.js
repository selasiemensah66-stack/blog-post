import { signIn, signOut, signUp, confirmSignUp, resendSignUpCode, getCurrentUser, fetchAuthSession } from "aws-amplify/auth";

export async function login(email, password) {
  const result = await signIn({ username: email, password });
  if (!result.isSignedIn && result.nextStep?.signInStep === "CONFIRM_SIGN_UP") {
    throw new Error("Please confirm your email first");
  }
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
    // Merge DynamoDB profile fields (profilePicture, username override, etc.)
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/user/${base.userId}`,
        { headers: {} }
      );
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