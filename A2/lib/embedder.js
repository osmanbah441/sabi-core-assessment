import { pipeline } from "@huggingface/transformers";

const MODEL_NAME = "Xenova/all-MiniLM-L6-v2";

let extractor = null;

/**
 * Lazily initialise the feature-extraction pipeline.
 * The model is downloaded on first call and cached locally.
 * Subsequent calls reuse the same pipeline instance.
 */
async function getExtractor() {
  if (!extractor) {
    console.log(`Loading embedding model: ${MODEL_NAME} ...`);
    extractor = await pipeline("feature-extraction", MODEL_NAME);
    console.log("Embedding model loaded.");
  }
  return extractor;
}

/**
 * Embed a single text string into a 384-dimension float vector
 * using the local all-MiniLM-L6-v2 model.
 *
 * @param {string} text
 * @returns {Promise<number[]>} 384-dim embedding vector
 */
export async function embedText(text) {
  const ext = await getExtractor();
  const output = await ext(text, { pooling: "mean", normalize: true });
  return Array.from(output.data);
}

/**
 * Embed multiple texts. Processes them one-by-one through the pipeline
 * (the local model doesn't benefit from batching the way a GPU API would).
 *
 * @param {string[]} texts
 * @returns {Promise<number[][]>}
 */
export async function embedTexts(texts) {
  const ext = await getExtractor();
  const results = [];
  for (const text of texts) {
    const output = await ext(text, { pooling: "mean", normalize: true });
    results.push(Array.from(output.data));
  }
  return results;
}
