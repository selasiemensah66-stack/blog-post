import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../lib/db.mjs";
import { ok, error } from "../lib/response.mjs";
import { requireAuth } from "../lib/auth.mjs";

export const handler = async (event) => {
  try {
    const user = await requireAuth(event);
    const postId = event.pathParameters?.postId;
    if (!postId) return error(400, "postId is required");

    const existing = await docClient.send(new GetCommand({
      TableName: TABLES.POSTS,
      Key: { postId },
    }));
    if (!existing.Item) return error(404, "Post not found");
    if (existing.Item.userId !== user.sub && !user.isAdmin) {
      return error(403, "You can only update your own posts");
    }

    const body = JSON.parse(event.body || "{}");
    const updated = {
      ...existing.Item,
      title: body.title ?? existing.Item.title,
      content: body.content ?? existing.Item.content,
      image: body.image ?? existing.Item.image,
      category: body.category ?? existing.Item.category,
      slug: body.title
        ? body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
        : existing.Item.slug,
      updatedAt: new Date().toISOString(),
    };

    await docClient.send(new PutCommand({ TableName: TABLES.POSTS, Item: updated }));
    return ok({ post: updated, slug: updated.slug });
  } catch (err) {
    console.error("updatePost error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to update post");
  }
};