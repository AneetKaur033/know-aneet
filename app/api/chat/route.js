import OpenAI from "openai";
import fs from "fs";
import path from "path";

const client = new OpenAI(); // reads OPENAI_API_KEY from environment

// Loaded once per server instance, reused across requests.
const embeddingsPath = path.join(process.cwd(), "data", "embeddings.json");
const records = JSON.parse(fs.readFileSync(embeddingsPath, "utf-8"));

function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function POST(req) {
  try {
    const { question } = await req.json();

    if (!question || typeof question !== "string") {
      return Response.json({ error: "Missing question" }, { status: 400 });
    }

    const questionEmbedding = await client.embeddings.create({
      model: "text-embedding-3-small",
      input: question
    });
    const qVector = questionEmbedding.data[0].embedding;

    const scored = records
      .map(r => ({ ...r, score: cosineSimilarity(qVector, r.embedding) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const context = scored.map(r => r.text).join("\n\n");
    const sources = [...new Set(scored.map(r => r.source))];

    const prompt = `You are answering questions about Aneet Kaur, based only on the context below. Answer in a friendly, concise way, in third person. If the answer isn't in the context, say you don't have that information.

Context:
${context}

Question: ${question}`;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }]
    });

    const answer = completion.choices[0].message.content;

    return Response.json({ answer, sources });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}
