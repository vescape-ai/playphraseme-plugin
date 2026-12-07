// Classic Search link per skills/playphraseme/references/url-contract.md.
export function classicSearchUrl(text, language = "en") {
  const params = new URLSearchParams({ language, q: text });
  return `https://www.playphrase.me/#/search?${params.toString().replace(/\*/g, "%2A")}`;
}
