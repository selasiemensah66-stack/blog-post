import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
export const docClient = DynamoDBDocumentClient.from(client);

export const TABLES = {
  USERS:    process.env.TABLE_USERS    || "Users",
  POSTS:    process.env.TABLE_POSTS    || "Posts",
  COMMENTS: process.env.TABLE_COMMENTS || "Comments",
};