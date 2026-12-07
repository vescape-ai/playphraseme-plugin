// One bounded anonymous GET per Learning API endpoint, as the skill prescribes.
// No retries, no auth, 10 s timeout. Prints a short sample and a Classic Search link.
import { classicSearchUrl } from "./urls.mjs";

const BASE = "https://www.playphrase.me/api/v1/learning";


async function get(pathAndQuery) {
  const res = await fetch(`${BASE}${pathAndQuery}`, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`${pathAndQuery} -> HTTP ${res.status}`);
  return res.json();
}

const checks = [
  ["suggestions", "/common-phrases/suggestions?q=break%20a%20leg&language=en&limit=3&translate-to=ko", "text"],
  ["common-phrases", "/common-phrases?language=en&skip=0&limit=3&language-level-from=B2&language-level-to=B2&idiom=true", "text"],
  ["common-words", "/common-words?language=en&skip=0&limit=3&language-level-from=B1&language-level-to=B1&translate-to=ko", "word"],
];

let failed = 0;
for (const [name, query, field] of checks) {
  try {
    const body = await get(query);
    if (!Array.isArray(body.items) || body.items.length === 0) throw new Error("no items");
    for (const item of body.items) {
      if (typeof item[field] !== "string") throw new Error(`item missing ${field}`);
    }
    console.log(`ok ${name}: ${body.items.length} items`);
    for (const item of body.items) {
      const label = item[field];
      const extra = [item["language-level"], item.translate].filter(Boolean).join(" · ");
      console.log(`   - ${label}${extra ? `  (${extra})` : ""}`);
      if (field === "text") console.log(`     ${classicSearchUrl(label)}`);
    }
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${name}: ${error.message}`);
  }
}
process.exit(failed ? 1 : 0);
