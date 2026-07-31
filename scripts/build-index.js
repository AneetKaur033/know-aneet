// Reads every .txt file in /documents, splits into chunks, embeds each
// chunk with OpenAI, and writes the result to data/embeddings.json.
//
// Run this locally whenever you add or change a document:
//   OPENAI_API_KEY=your-key npm run build-index
//
// The output file (data/embeddings.json) is committed to the repo and
// read by the API route at request time, so the live site never needs
// to re-embed anything or store a real vector database.

const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");

const client = new OpenAI(); // reads OPENAI_API_KEY from environment
const DOCS_FOLDER = path.join(__dirname, "..", "documents");
const OUTPUT_FILE = path.join(__dirname, "..", "data", "embeddings.json");
const CHUNK_SIZE = 500;

function chunkText(text, chunkSize) {
  const chunks = [];
  for (let i = 0; i < text.length; i += chunkSize) {
    chunks.push(text.slice(i, i + chunkSize));
  }
  return chunks;
}

async function embed(text) {
  const response = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: text
  });
  return response.data[0].embedding;
}

async function main() {
  const files = fs.readdirSync(DOCS_FOLDER).filter(f => f.endsWith(".txt"));

  if (files.length === 0) {
    console.log(`No .txt files found in ${DOCS_FOLDER}. Add some and rerun.`);
    return;
  }

  const records = [];

  for (const filename of files) {
    const text = fs.readFileSync(path.join(DOCS_FOLDER, filename), "utf-8");
    const chunks = chunkText(text, CHUNK_SIZE);

    for (const chunk of chunks) {
      const embedding = await embed(chunk);
      records.push({ source: filename, text: chunk, embedding });
      console.log(`Embedded a chunk from ${filename}`);
    }
  }

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(records));
  console.log(`\nDone. Wrote ${records.length} chunks to ${OUTPUT_FILE}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
