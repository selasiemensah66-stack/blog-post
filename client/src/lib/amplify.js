import { Amplify } from "aws-amplify";

// Cookie-based storage shared across *.oswaldmens.com subdomains
const cookieStorage = {
  getItem(key) {
    const match = document.cookie.match(new RegExp("(^| )" + key + "=([^;]+)"));
    return match ? decodeURIComponent(match[2]) : null;
  },
  setItem(key, value) {
    document.cookie = key + "=" + encodeURIComponent(value) + "; path=/; domain=.oswaldmens.com; secure; samesite=lax";
  },
  removeItem(key) {
    document.cookie = key + "=; path=/; domain=.oswaldmens.com; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  },
};

export function configureAmplify() {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
        userPoolClientId: import.meta.env.VITE_COGNITO_CLIENT_ID,
        region: import.meta.env.VITE_AWS_REGION || "us-east-1",
        loginWith: { email: true },
      },
    },
  });
}