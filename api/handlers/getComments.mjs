import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";

export const handler = async (event) => {
  try {
    // Path is /api/comment/getPostComments/{postId}
    // API Gateway puts the {postId} into pathParameters
    const postId = event.pathParameters?.postId;
    if (!postId) return error(400, "postId is required");

    const res = await docClient.send(new QueryCommand({
      TableName: TABLES.COMMENTS,
      KeyConditionExpression: "postId = :p",
      ExpressionAttributeValues: { ":p": postId },
      ScanIndexForward: false, // newest first
    }));

    return ok(res.Items || []);
  } catch (err) {
    console.error("getComments error:", err);
    return error(500, err.message || "Failed to fetch comments");
  }
};