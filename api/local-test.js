import { handler as getPosts } from "./handlers/getPosts.mjs";

const run = async () => {
  console.log("--- getPosts (empty event) ---");
  const r1 = await getPosts({ queryStringParameters: null });
  console.log("Status:", r1.statusCode);
  console.log("Body:", JSON.parse(r1.body));

  console.log("\n--- getPosts (slug=hello) ---");
  const r2 = await getPosts({ queryStringParameters: { slug: "hello" } });
  console.log("Status:", r2.statusCode);
  console.log("Body:", JSON.parse(r2.body));
};

run().catch(err => { console.error(err); process.exit(1); });