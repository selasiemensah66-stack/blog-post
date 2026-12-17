import { GetCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";
import { requireAuth } from "../lib/auth.mjs";

export const handler = async (event) => {
  try {
    const user = await requireAuth(event);
    const commentId = event.pathParameters?.commentId;
    const postId = event.queryStringParameters?.postId;
    if (!commentId || !postId) return error(400, "commentId and postId are required");

    const current = await docClient.send(new GetCommand({
      TableName: TABLES.COMMENTS,
      Key: { postId, commentId },
    }));
    if (!current.Item) return error(404, "Comment not found");
    if (current.Item.userId !== user.sub && !user.isAdmin) {
      return error(403, "You can only delete your own comment");
    }

    await docClient.send(new DeleteCommand({
      TableName: TABLES.COMMENTS,
      Key: { postId, commentId },
    }));
    return ok({ message: "Comment deleted" });
  } catch (err) {
    console.error("deleteComment error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to delete comment");
  }
};