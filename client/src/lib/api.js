import { fetchAuthSession } from "aws-amplify/auth";

const BASE = import.meta.env.VITE_API_URL;

function getCookieToken() {
  const m = document.cookie.match(/(^| )oswald_token=([^;]+)/);
  return m ? decodeURIComponent(m[2]) : null;
}

async function authHeader() {
  // Cookie first
  const cookieToken = getCookieToken();
  if (cookieToken) return { Authorization: `Bearer ${cookieToken}` };
  // Fallback to Amplify
  try {
    const session = await fetchAuthSession();
    const token = session.tokens?.accessToken?.toString();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

export async function apiGet(path) {
  const res = await fetch(`${BASE}${path}`, { headers: await authHeader(), credentials: "include" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `GET ${path} failed`);
  return data;
}

export async function apiPost(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(await authHeader()) },
    body: JSON.stringify(body),
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `POST ${path} failed`);
  return data;
}

export async function apiPut(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...(await authHeader()) },
    body: JSON.stringify(body ?? {}),
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `PUT ${path} failed`);
  return data;
}

export async function apiDelete(path) {
  const res = await fetch(`${BASE}${path}`, {
    method: "DELETE",
    headers: await authHeader(),
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `DELETE ${path} failed`);
  return data;
}

export async function uploadToS3(file) {
  const presign = await apiPost("/api/upload/presign", {
    filename: file.name,
    contentType: file.type || "application/octet-stream",
  });
  const res = await fetch(presign.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  if (!res.ok) throw new Error("S3 upload failed");
  return { key: presign.key, url: presign.publicUrl };
}