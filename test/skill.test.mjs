import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { classicSearchUrl } from "../scripts/urls.mjs";
import { hashFile, listSkillFiles, SKILL_DIR } from "../scripts/skill-files.mjs";

const upstream = JSON.parse(readFileSync("UPSTREAM.json", "utf8"));

test("skill files are byte-identical to the pinned upstream commit", () => {
  const actual = Object.fromEntries(listSkillFiles().map((f) => [f, hashFile(f)]));
  assert.deepEqual(actual, upstream.files);
});

test("SKILL.md has portable frontmatter", () => {
  const text = readFileSync(`${SKILL_DIR}/SKILL.md`, "utf8");
  const match = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(match, "frontmatter present");
  assert.match(match[1], /^name: playphraseme$/m);
  assert.match(match[1], /^description: .{40,}/m);
});

test("every relative markdown link inside the skill resolves", () => {
  const missing = [];
  for (const file of listSkillFiles().filter((f) => f.endsWith(".md"))) {
    const text = readFileSync(file, "utf8");
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/i.test(target) || target.startsWith("#")) continue;
      const resolved = path.join(path.dirname(file), target.split("#")[0]);
      if (!existsSync(resolved)) missing.push(`${file} -> ${target}`);
    }
  }
  assert.deepEqual(missing, []);
});

test("Classic Search links match the upstream URL contract examples", () => {
  const contract = readFileSync(`${SKILL_DIR}/references/url-contract.md`, "utf8");
  const cases = [
    ["thank you", "https://www.playphrase.me/#/search?language=en&q=thank+you"],
    ['"i love you"', "https://www.playphrase.me/#/search?language=en&q=%22i+love+you%22"],
    ["hello * world", "https://www.playphrase.me/#/search?language=en&q=hello+%2A+world"],
    ["gr: go home", "https://www.playphrase.me/#/search?language=en&q=gr%3A+go+home"],
  ];
  for (const [text, expected] of cases) {
    assert.equal(classicSearchUrl(text), expected);
    assert.ok(contract.includes(expected), `contract still documents ${expected}`);
    const q = new URLSearchParams(new URL(expected).hash.split("?")[1]).get("q");
    assert.equal(q, text, "decoded query equals exact text");
  }
});
