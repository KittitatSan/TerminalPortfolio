import test from "node:test";
import assert from "node:assert/strict";
import { longestCommonPrefix, parseCommandLine, resolvePath } from "../src/lib/terminalLogic.js";

test("parseCommandLine maps aliases and extracts args", () => {
  const parsed = parseCommandLine("cv now", { cv: "resume" });
  assert.equal(parsed.command, "resume");
  assert.equal(parsed.arg, "now");
});

test("resolvePath handles parent traversal", () => {
  const resolved = resolvePath("../projects", ["work", "api"]);
  assert.deepEqual(resolved, ["work", "projects"]);
});

test("resolvePath handles root paths", () => {
  const resolved = resolvePath("~/projects/demo", ["tmp"]);
  assert.deepEqual(resolved, ["projects", "demo"]);
});

test("longestCommonPrefix returns shared start", () => {
  const prefix = longestCommonPrefix(["project", "projects", "progress"]);
  assert.equal(prefix, "pro");
});
