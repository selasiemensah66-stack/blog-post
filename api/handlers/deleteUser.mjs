import { DeleteCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";
import { requireAuth } from "../lib/auth.mjs";

export const handler = async (event) => {
  try {
    const user = await requireAuth(event);
    const userId = event.pathParameters?.userId;

    // Only owner or admin can delete
    if (userId !== user.sub && !user.isAdmin) {
      return error(403, "You can only delete your own account");
    }

    const existing = await docClient.send(new GetCommand({
      TableName: TABLES.USERS,
      Key: { UserId: userId },
    }));
    if (!existing.Item) return error(404, "User not found");

    await docClient.send(new DeleteCommand({
      TableName: TABLES.USERS,
      Key: { UserId: userId },
    }));

    return ok({ message: "User deleted" });
  } catch (err) {
    console.error("deleteUser error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to delete user");
  }
};