import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";

export const handler = async (event) => {
  try {
    const userId = event.pathParameters?.userId;
    if (!userId) return error(400, "userId is required");

    const res = await docClient.send(new GetCommand({
      TableName: TABLES.USERS,
      Key: { UserId: userId },   // ← capital U to match your table
    }));

    if (!res.Item) return error(404, "User not found");
    return ok(res.Item);
  } catch (err) {
    console.error("getUser error:", err);
    return error(500, err.message || "Failed to fetch user");
  }
};