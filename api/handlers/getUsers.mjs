import { ScanCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";
import { requireAuth } from "../lib/auth.mjs";

export const handler = async (event) => {
  try {
    const user = await requireAuth(event);
    if (!user.isAdmin) return error(403, "Only admins can list users");

    const res = await docClient.send(new ScanCommand({
      TableName: TABLES.USERS,
      Limit: 50,
    }));

    const users = res.Items || [];
    return ok({
      users,
      totalUsers: users.length,
      lastMonthUsers: 0,
    });
  } catch (err) {
    console.error("getUsers error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to list users");
  }
};