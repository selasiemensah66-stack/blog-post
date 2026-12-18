import { Amplify } from "aws-amplify";

// Shared cookie helpers scoped to .oswaldmens.com
const COOKIE_DOMAIN = ".oswaldmens.com";
const COGNITO_PREFIX = "CognitoIdentityServiceProvider.";

function setCookie(name, value, days = 7) {
  const exp = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = name + "=" + encodeURIComponent(value) + "; path=/; domain=" + COOKIE_DOMAIN + "; expires=" + exp + "; secure; samesite=lax";
}
function getCookie(name) {
  const m = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[2]) : null;
}
function delCookie(name) {
  document.cookie = name + "=; path=/; domain=" + COOKIE_DOMAIN + "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
}

// Monkey-patch localStorage so any Cognito* key is stored in the shared cookie
(function patchStorage() {
  const origSet = Storage.prototype.setItem;
  const origGet = Storage.prototype.getItem;
  const origRemove = Storage.prototype.removeItem;

  Storage.prototype.setItem = function (key, value) {
    if (typeof key === "string" && key.startsWith(COGNITO_PREFIX)) {
      setCookie("oswald_" + key, value);
    }
    return origSet.apply(this, arguments);
  };
  Storage.prototype.getItem = function (key) {
    if (typeof key === "string" && key.startsWith(COGNITO_PREFIX)) {
      const c = getCookie("oswald_" + key);
      if (c) return c;
    }
    return origGet.apply(this, arguments);
  };
  Storage.prototype.removeItem = function (key) {
    if (typeof key === "string" && key.startsWith(COGNITO_PREFIX)) {
      delCookie("oswald_" + key);
    }
    return origRemove.apply(this, arguments);
  };
})();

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