import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import { ok, error } from "../lib/response.mjs";
import { requireAuth } from "../lib/auth.mjs";

const s3 = new S3Client({ region: process.env.AWS_REGION || "us-east-1" });
const BUCKET = process.env.S3_BUCKET || "blog-images-588282342558";

export const handler = async (event) => {
  try {
    const user = await requireAuth(event);

    const body = JSON.parse(event.body || "{}");
    const { filename, contentType } = body;
    if (!filename || !contentType) {
      return error(400, "filename and contentType are required");
    }

    const key = `posts/${Date.now()}-${randomUUID()}-${filename}`;

    const cmd = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(s3, cmd, { expiresIn: 300 });

    return ok({
      uploadUrl,
      key,
      publicUrl: `https://${BUCKET}.s3.amazonaws.com/${key}`,
    });
  } catch (err) {
    console.error("presignUpload error:", err);
    if (err.statusCode) return error(err.statusCode, err.message);
    return error(500, err.message || "Failed to generate upload URL");
  }
};