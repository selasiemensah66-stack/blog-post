import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";
import { requireAuth } from "../lib/auth.mjs";
import { randomUUID } from "crypto";

export const handler = async (event) => {
  try {
    const user = await requireAuth(event);
    if (!user.isAdmin) return error(403, "Only admins can create posts");

    const body = JSON.parse(event.body || "{}");
    if (!body.title || !body.content) {
      return error(400, "Title and content are required");
    }

    const postId = randomUUID();
    const slug = body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    const post = {
      postId,
      slug,
      title: body.title,
      content: body.content,
      image: body.image || "",
      category: body.category || "uncategorized",
      userId: user.sub,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await docClient.send(new PutCommand({ TableName: TABLES.POSTS, Item: post }));
    return ok({ post }, 201);
  } catch (err) {
    console.error("createPost error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to create post");
  }
};