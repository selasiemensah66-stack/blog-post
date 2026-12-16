import { PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";
import { requireAuth } from "../lib/auth.mjs";

export const handler = async (event) => {
  try {
    const user = await requireAuth(event);
    const userId = event.pathParameters?.userId;

    // Only the user themselves can update their own profile
    if (userId !== user.sub) {
      return error(403, "You can only update your own profile");
    }

    const body = JSON.parse(event.body || "{}");
    const existing = await docClient.send(new GetCommand({
      TableName: TABLES.USERS,
      Key: { UserId: userId },
    }));

    const updated = {
      UserId: userId,
      email: body.email || existing.Item?.email || user.email,
      username: body.username || existing.Item?.username || "",
      profilePicture: body.profilePicture || existing.Item?.profilePicture || "",
      isAdmin: existing.Item?.isAdmin || false,
      createdAt: existing.Item?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await docClient.send(new PutCommand({
      TableName: TABLES.USERS,
      Item: updated,
    }));

    return ok(updated);
  } catch (err) {
    console.error("updateUser error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to update user");
  }
};