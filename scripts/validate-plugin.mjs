import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const PLUGIN_SCHEMA_URL = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const DISPLAY_NAME = "PlayPhrase.me — movie clip English (potapenko skill wrap)";

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

export async function validateManifests() {
  const plugin = readJson("plugin.json");
  const cursor = readJson(".cursor-plugin/plugin.json");
  const response = await fetch(PLUGIN_SCHEMA_URL);
  if (!response.ok) throw new Error(`schema fetch failed ${response.status}`);
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validate = ajv.compile(await response.json());
  const errors = [];
  if (!validate(plugin)) errors.push(`plugin.json: ${ajv.errorsText(validate.errors)}`);
  if (plugin.$schema !== PLUGIN_SCHEMA_URL) errors.push("plugin.json $schema must be the 1.0.0 plugin schema");
  if (Object.hasOwn(plugin, "displayName")) errors.push("plugin.json must not put displayName at the root");
  const displayName = plugin.extensions?.["com.cursor.plugin"]?.displayName;
  if (displayName !== DISPLAY_NAME) errors.push(`unexpected displayName: ${displayName}`);
  if (cursor.displayName !== displayName) errors.push("cursor manifest displayName drifted");
  for (const key of ["name", "version", "description", "license"]) {
    if (plugin[key] !== cursor[key]) errors.push(`manifests disagree on ${key}`);
  }
  for (const word of ["potapenko", "playphraseme-skill", "MIT", "Wraps"]) {
    if (!plugin.description.includes(word)) errors.push(`description missing credit word ${word}`);
  }
  if (cursor.skills !== "./skills/" || !existsSync("skills/playphraseme/SKILL.md")) {
    errors.push("skills/playphraseme/SKILL.md must exist and be referenced");
  }
  if (existsSync("mcp.json")) errors.push("this plugin is instruction-only; mcp.json is unexpected");
  if (/"(variables|env)"/.test(JSON.stringify(plugin) + JSON.stringify(cursor))) {
    errors.push("no variables or secrets expected: the API is public and keyless");
  }
  return errors;
}

const invokedDirectly = process.argv[1]
  && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (invokedDirectly) {
  const errors = await validateManifests();
  if (errors.length) {
    errors.forEach((e) => console.error(e));
    process.exit(1);
  }
  console.log("plugin.json matches the Agent Plugins 1.0.0 schema; manifests agree");
}
