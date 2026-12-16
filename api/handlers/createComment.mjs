import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";
import { requireAuth } from "../lib/auth.mjs";
import { randomUUID } from "crypto";

export const handler = async (event) => {
  try {
    const user = await requireAuth(event);

    const body = JSON.parse(event.body || "{}");
    const { postId, content } = body;
    if (!postId || !content) {
      return error(400, "postId and content are required");
    }

    const commentId = `${Date.now()}#${randomUUID()}`;
    const comment = {
      postId,
      commentId,
      content,
      userId: user.sub,
      likes: [],
      numberOfLikes: 0,
      createdAt: new Date().toISOString(),
    };

    await docClient.send(new PutCommand({
      TableName: TABLES.COMMENTS,
      Item: comment,
    }));

    return ok(comment, 201);
  } catch (err) {
    console.error("createComment error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to create comment");
  }
};