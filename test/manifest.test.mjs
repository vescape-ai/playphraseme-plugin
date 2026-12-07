import assert from "node:assert/strict";
import test from "node:test";
import { validateManifests } from "../scripts/validate-plugin.mjs";

test("manifests match the Agent Plugins schema and credit upstream", async () => {
  assert.deepEqual(await validateManifests(), []);
});
