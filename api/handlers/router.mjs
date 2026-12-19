import { ok, error } from "../lib/response.mjs";
import { handler as getPosts } from "./getPosts.mjs";
import { handler as createPost } from "./createPost.mjs";
import { handler as getComments } from "./getComments.mjs";
import { handler as createComment } from "./createComment.mjs";
import { handler as likeComment } from "./likeComment.mjs";
import { handler as editComment } from "./editComment.mjs";
import { handler as deleteComment } from "./deleteComment.mjs";
import { handler as getAllComments } from "./getAllComments.mjs";
import { handler as getUser } from "./getUser.mjs";
import { handler as updateUser } from "./updateUser.mjs";
import { handler as getUsers } from "./getUsers.mjs";
import { handler as deleteUser } from "./deleteUser.mjs";
import { handler as deletePost } from "./deletePost.mjs";
import { handler as updatePost } from "./updatePost.mjs";
import { handler as presignUpload } from "./presignUpload.mjs";
import { handler as setSessionCookie } from "./setSessionCookie.mjs";
import { handler as clearSessionCookie } from "./clearSessionCookie.mjs";
import { handler as getSession } from "./getSession.mjs";

const routes = [
  { method: "GET",    re: /^\/api\/post\/getposts$/,                        fn: getPosts },
  { method: "POST",   re: /^\/api\/post\/create$/,                          fn: createPost },
  { method: "GET",    re: /^\/api\/comment\/getPostComments\/([^/]+)$/,     fn: getComments,      param: "postId" },
  { method: "POST",   re: /^\/api\/comment\/create$/,                       fn: createComment },
  { method: "PUT",    re: /^\/api\/comment\/likeComment\/([^/]+)$/,         fn: likeComment,      param: "commentId" },
  { method: "PUT",    re: /^\/api\/comment\/editComment\/([^/]+)$/,         fn: editComment,      param: "commentId" },
  { method: "DELETE", re: /^\/api\/comment\/deleteComment\/([^/]+)$/,       fn: deleteComment,    param: "commentId" },
  { method: "GET",    re: /^\/api\/comment\/getcomments$/,                  fn: getAllComments },
  { method: "GET",    re: /^\/api\/user\/getusers$/,                        fn: getUsers },
  { method: "GET",    re: /^\/api\/user\/([^/]+)$/,                         fn: getUser,          param: "userId" },
  { method: "PUT",    re: /^\/api\/user\/update\/([^/]+)$/,                 fn: updateUser,       param: "userId" },
  { method: "DELETE", re: /^\/api\/user\/delete\/([^/]+)$/,                 fn: deleteUser,       param: "userId" },
  { method: "DELETE", re: /^\/api\/post\/deletepost\/([^/]+)\/([^/]+)$/,    fn: deletePost,       param: "postId",  param2: "userId" },
  { method: "PUT",    re: /^\/api\/post\/updatepost\/([^/]+)\/([^/]+)$/,    fn: updatePost,       param: "postId",  param2: "userId" },
  { method: "POST",   re: /^\/api\/upload\/presign$/,                       fn: presignUpload },
  { method: "POST",   re: /^\\/api\\/auth\\/set-cookie$/,   fn: setSessionCookie },
  { method: "POST",   re: /^\\/api\\/auth\\/clear-cookie$/, fn: clearSessionCookie },
  { method: "GET",    re: /^\\/api\\/auth\\/session$/,      fn: getSession },
];

const CORS_ORIGIN = process.env.CORS_ORIGIN || "https://blog-post.amplify.app";
const corsHeaders = {
  "Access-Control-Allow-Origin": CORS_ORIGIN,
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "content-type,authorization",
  "Access-Control-Allow-Credentials": "true",
};

export const handler = async (event) => {
  const method = event.requestContext?.http?.method || "GET";
  const rawPath = event.rawPath || "/";

  if (method === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }

  console.log("[router] " + method + " " + rawPath);

  for (const r of routes) {
    if (r.method !== method) continue;
    const match = rawPath.match(r.re);
    if (!match) continue;

    event.pathParameters = { ...(event.pathParameters || {}) };
    if (r.param)  event.pathParameters[r.param]  = match[1];
    if (r.param2) event.pathParameters[r.param2] = match[2];

    try {
      return await r.fn(event);
    } catch (err) {
      console.error("[router] error in " + method + " " + rawPath + ":", err);
      return error(500, err.message || "Internal error");
    }
  }

  return error(404, "No route for " + method + " " + rawPath);
};
