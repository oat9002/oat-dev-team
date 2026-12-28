// Run with: node --test plugins/dev-team/skills/plan/build-issue.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./build-issue.mjs", import.meta.url));
const template = readFileSync(new URL("./template.md", import.meta.url), "utf8");
const BASE = "a".repeat(40);
const filled = template
    .replace(/\[\[IMAGE: \w+\]\]/g, "![Mock](https://example.com/a.png)")
    .replace("[[FILL: the detailed plan]]", "DETAIL")
    .replace(/\[\[FILL:[\s\S]*?\]\]/g, "x");

function build(plan, { mock, base = BASE } = {}) {
    const dir = mkdtempSync(path.join(tmpdir(), "plan-"));
    writeFileSync(path.join(dir, "plan.md"), plan);
    if (mock) writeFileSync(path.join(dir, "mock-after.html"), mock);
    const { status, stderr } = spawnSync("node", [script, dir, base], { encoding: "utf8" });
    const out = path.join(dir, "issue.md");
    return { status, stderr, issue: existsSync(out) ? readFileSync(out, "utf8") : "" };
}
const refuses = (name, plan, options) =>
    test(`refuses ${name}`, () => assert.equal(build(plan, options).status, 1));

test("writes the marker and the plan unchanged", () => {
    const plan = filled.replace("DETAIL", () => "`<Foo style={{ a: 1 }} />` & cost $& $1");
    const { status, stderr, issue } = build(plan);
    assert.equal(status, 0, stderr);
    assert.ok(issue.startsWith(`<!-- dev-team-plan base:${BASE} -->\n\n## 1. For you to review`));
    assert.ok(issue.includes("`<Foo style={{ a: 1 }} />` & cost $& $1"));
});
test("adds the mock's source without comments", () => {
    const { issue } = build(filled, { mock: "<style>\n/* note */\nb { color: red }\n</style>$&" });
    assert.ok(issue.includes("`````html\n<style>\nb { color: red }\n</style>$&\n`````"));
});
test("accepts a picture uploaded to GitLab", () =>
    assert.equal(build(filled.replace("https://example.com/a.png", "/uploads/ab/a.png")).status, 0));
test("accepts a slash line in a code block", () =>
    assert.equal(build(filled.replace("DETAIL", "```\n/close\n```")).status, 0));

refuses("an unfinished template", template);
refuses("a missing section", filled.replace("### What it does", "### Other"));
refuses("a picture that isn't uploaded", filled.replace("https://example.com/a.png", "a.png"));
refuses("a line GitLab would run as a command", filled.replace("DETAIL", "/close"));
refuses("a code block that isn't closed", filled.replace("DETAIL", "```\nx"));
refuses("a short base commit", filled, { base: "abc" });
refuses("an issue GitHub would reject", filled.replace("DETAIL", "x".repeat(66000)));
