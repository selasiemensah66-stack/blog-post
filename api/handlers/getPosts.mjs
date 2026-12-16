import { ScanCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";

export const handler = async (event) => {
  try {
    const qs = event.queryStringParameters || {};
    const limit = parseInt(qs.limit || "9", 10);

    if (qs.slug) {
      const res = await docClient.send(new QueryCommand({
        TableName: TABLES.POSTS,
        IndexName: "slug-index",
        KeyConditionExpression: "slug = :s",
        ExpressionAttributeValues: { ":s": qs.slug },
        Limit: 1,
      }));
      return ok({ posts: res.Items || [], totalPosts: res.Items?.length || 0, lastMonthPosts: 0 });
    }

    const res = await docClient.send(new ScanCommand({ TableName: TABLES.POSTS, Limit: limit }));
    let posts = res.Items || [];

    if (qs.searchTerm) {
      const t = qs.searchTerm.toLowerCase();
      posts = posts.filter(p => (p.title || "").toLowerCase().includes(t) || (p.content || "").toLowerCase().includes(t));
    }
    if (qs.category && qs.category !== "uncategorized") posts = posts.filter(p => p.category === qs.category);
    if (qs.userId) posts = posts.filter(p => p.userId === qs.userId);

    posts.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

    return ok({ posts, totalPosts: posts.length, lastMonthPosts: 0 });
  } catch (err) {
    console.error("getPosts error:", err);
    return error(500, err.message || "Failed to fetch posts");
  }
};