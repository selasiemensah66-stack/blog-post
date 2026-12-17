import { GetCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";
import { requireAuth } from "../lib/auth.mjs";

export const handler = async (event) => {
  try {
    const user = await requireAuth(event);
    const postId = event.pathParameters?.postId;
    if (!postId) return error(400, "postId is required");

    const current = await docClient.send(new GetCommand({
      TableName: TABLES.POSTS,
      Key: { postId },
    }));
    if (!current.Item) return error(404, "Post not found");
    if (current.Item.userId !== user.sub && !user.isAdmin) {
      return error(403, "You can only delete your own posts");
    }

    await docClient.send(new DeleteCommand({
      TableName: TABLES.POSTS,
      Key: { postId },
    }));
    return ok({ message: "Post deleted" });
  } catch (err) {
    console.error("deletePost error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to delete post");
  }
};