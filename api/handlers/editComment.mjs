import { GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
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
      return error(403, "You can only edit your own comment");
    }

    const body = JSON.parse(event.body || "{}");
    const res = await docClient.send(new UpdateCommand({
      TableName: TABLES.COMMENTS,
      Key: { postId, commentId },
      UpdateExpression: "SET content = :c, updatedAt = :u",
      ExpressionAttributeValues: { ":c": body.content, ":u": new Date().toISOString() },
      ReturnValues: "ALL_NEW",
    }));
    return ok(res.Attributes);
  } catch (err) {
    console.error("editComment error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to edit comment");
  }
};