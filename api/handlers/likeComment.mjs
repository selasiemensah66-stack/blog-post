import { GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";
import { requireAuth } from "../lib/auth.mjs";

export const handler = async (event) => {
  try {
    const user = await requireAuth(event);
    const commentId = event.pathParameters?.commentId;
    if (!commentId) return error(400, "commentId is required");

    // The route only has commentId, so we need to know postId too.
    // We pass postId in the query string: ?postId=abc
    const postId = event.queryStringParameters?.postId;
    if (!postId) return error(400, "postId query param is required");

    const current = await docClient.send(new GetCommand({
      TableName: TABLES.COMMENTS,
      Key: { postId, commentId },
    }));
    if (!current.Item) return error(404, "Comment not found");

    const likes = current.Item.likes || [];
    const hasLiked = likes.includes(user.sub);
    const newLikes = hasLiked
      ? likes.filter(id => id !== user.sub)
      : [...likes, user.sub];

    const res = await docClient.send(new UpdateCommand({
      TableName: TABLES.COMMENTS,
      Key: { postId, commentId },
      UpdateExpression: "SET likes = :l, numberOfLikes = :n",
      ExpressionAttributeValues: {
        ":l": newLikes,
        ":n": newLikes.length,
      },
      ReturnValues: "ALL_NEW",
    }));

    return ok(res.Attributes);
  } catch (err) {
    console.error("likeComment error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to like comment");
  }
};