import { readFileSync, writeFileSync } from "node:fs";
import { hashFile, listSkillFiles } from "./skill-files.mjs";

const upstream = JSON.parse(readFileSync("UPSTREAM.json", "utf8"));
upstream.files = Object.fromEntries(listSkillFiles().map((f) => [f, hashFile(f)]));
writeFileSync("UPSTREAM.json", JSON.stringify(upstream, null, 2) + "\n");
console.log(`hashed ${Object.keys(upstream.files).length} files; update commit/commitDate by hand`);
