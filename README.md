# Know Aneet

A small website where visitors can ask questions about Aneet Kaur and get answers grounded in her resume and career notes, using a retrieval augmented generation (RAG) pipeline built on the OpenAI API.

## How it works

* `documents/` holds the source text (resume, notes).
* `npm run build-index` reads those files, chunks them, embeds each chunk with OpenAI, and writes `data/embeddings.json`.
* The `/api/chat` route embeds each visitor question, finds the most similar chunks by cosine similarity, and asks a chat model to answer using only that retrieved context.
* The homepage is a simple chat interface.

## Local setup

```
npm install
```

Set your OpenAI API key (PowerShell):
```
$env:OPENAI_API_KEY="your-key-here"
```

Build the embeddings index (rerun this any time you change a document):
```
npm run build-index
```

Run the site locally:
```
npm run dev
```

Visit http://localhost:3000

## Deploying to Vercel

1. Push this project to a GitHub repo.
2. Go to vercel.com, "Add New Project," and import the repo.
3. In the project's Environment Variables settings, add `OPENAI_API_KEY` with your key.
4. Deploy.

`data/embeddings.json` is committed to the repo, so the live site doesn't need to re-embed anything at request time, it only embeds the visitor's question.
