import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export const SKILL_DIR = "skills/playphraseme";

export function listSkillFiles(dir = SKILL_DIR) {
  const files = [];
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(full.split(path.sep).join("/"));
    }
  };
  walk(dir);
  return files.sort();
}

export function hashFile(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}
