import { ok, error } from "../lib/response.mjs";
import { handler as getPosts } from "./getPosts.mjs";
import { handler as createPost } from "./createPost.mjs";
import { handler as getComments } from "./getComments.mjs";
import { handler as createComment } from "./createComment.mjs";
import { handler as likeComment } from "./likeComment.mjs";
import { handler as getUser } from "./getUser.mjs";
import { handler as updateUser } from "./updateUser.mjs";
import { handler as getUsers } from "./getUsers.mjs";
import { handler as deleteUser } from "./deleteUser.mjs";
import { handler as presignUpload } from "./presignUpload.mjs";
import { handler as editComment } from "./editComment.mjs";
import { handler as deleteComment } from "./deleteComment.mjs";
import { handler as getAllComments } from "./getAllComments.mjs";
import { handler as deletePost } from "./deletePost.mjs";
import { handler as updatePost } from "./updatePost.mjs";

const routes = [
  { method: "GET",    path: /^\/api\/post\/getposts$/,                        fn: getPosts },
  { method: "POST",   path: /^\/api\/post\/create$/,                          fn: createPost },
  { method: "GET",    path: /^\/api\/comment\/getPostComments\/([^/]+)$/,     fn: getComments, param: "postId" },
  { method: "POST",   path: /^\/api\/comment\/create$/,                        fn: createComment },
  { method: "PUT",    path: /^\/api\/comment\/likeComment\/([^/]+)$/,         fn: likeComment, param: "commentId" },
  { method: "GET",    path: /^\/api\/user\/getusers$/,                         fn: getUsers },
  { method: "GET",    path: /^\/api\/user\/([^/]+)$/,                          fn: getUser, param: "userId" },
  { method: "PUT",    path: /^\/api\/user\/update\/([^/]+)$/,                  fn: updateUser, param: "userId" },
  { method: "DELETE", path: /^\/api\/user\/delete\/([^/]+)$/,                  fn: deleteUser, param: "userId" },
  { method: "POST",   path: /^\/api\/upload\/presign$/,                        fn: presignUpload },
  { method: "PUT",    path: /^\\/api\\/comment\\/editComment\\/([^/]+)$/,   fn: editComment, param: "commentId" },
  { method: "DELETE", path: /^\\/api\\/comment\\/deleteComment\\/([^/]+)$/, fn: deleteComment, param: "commentId" },
  { method: "GET",    path: /^\\/api\\/comment\\/getcomments$/,           fn: getAllComments },
  { method: "DELETE", path: /^\\/api\\/post\\/deletepost\\/([^/]+)\\/([^/]+)$/, fn: deletePost, param: "postId" },
  { method: "PUT",    path: /^\\/api\\/post\\/updatepost\\/([^/]+)\\/([^/]+)$/, fn: updatePost, param: "postId" },
];

export const handler = async (event) => {
  const method = event.requestContext?.http?.method || "GET";
  const rawPath = event.rawPath || "/";

  // Handle CORS preflight immediately
  if (method === "OPTIONS") {
    return {
      statusCode: 204,
      headers: {
        "Access-Control-Allow-Origin": "https://blog-post.amplify.app",
        "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "content-type,authorization",
        "Access-Control-Allow-Credentials": "true",
      },
      body: "",
    };
  }

  console.log(`[router] ${method} ${rawPath}`);

  for (const r of routes) {
    if (r.method !== method) continue;
    const match = rawPath.match(r.path);
    if (!match) continue;

    if (r.param) {
      event.pathParameters = { ...(event.pathParameters || {}), [r.param]: match[1] };
    }

    try {
      return await r.fn(event);
    } catch (err) {
      console.error(`[router] error in ${method} ${rawPath}:`, err);
      return error(500, err.message || "Internal error");
    }
  }

  return error(404, `No route for ${method} ${rawPath}`);
};