// Run with: node --test plugins/dev-team/skills/plan/build-plan.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./build-plan.mjs", import.meta.url));
const template = readFileSync(new URL("./template.html", import.meta.url), "utf8");
const BASE = "a".repeat(40);

const filled = template
    .replace(/<div id="summary">[\s\S]*?<\/div>/, '<div id="summary"><p>Shows A &amp; B.</p></div>')
    .replace(
        /<ul id="files">[\s\S]*?<\/ul>/,
        '<ul id="files">\n<li><code>src/a.ts</code>: new field</li>\n<li><code>src/b.ts</code>: use it</li>\n</ul>'
    )
    .replace(/\[\[FILL:[\s\S]*?\]\]/g, "x");

function build(draft, plan, base = BASE) {
    const dir = mkdtempSync(path.join(tmpdir(), "plan-"));
    writeFileSync(path.join(dir, "draft.html"), draft);
    writeFileSync(path.join(dir, "agent-plan.md"), plan);
    const run = spawnSync("node", [script, dir, base], { encoding: "utf8" });
    const read = (name) => readFileSync(path.join(dir, name), "utf8");
    return { ...run, read };
}

test("page and issue hold the same agent plan", () => {
    const plan = "## Task 1\n\nReturn `<Foo style={{ a: 1 }} />` & cost $& $1";
    const out = build(filled, plan);
    assert.equal(out.status, 0, out.stderr);
    assert.ok(out.read("issue.md").includes(plan));
    assert.ok(out.read("plan.html").includes("&lt;Foo style={{ a: 1 }} /&gt;` &amp; cost $&amp; $1"));
});

test("issue has the marker, summary, files and mock", () => {
    const issue = build(filled, "plan").read("issue.md");
    assert.ok(issue.startsWith(`<!-- dev-team-plan base:${BASE} -->`));
    assert.ok(issue.includes("Shows A & B."));
    assert.ok(issue.includes("- `src/a.ts`: new field\n- `src/b.ts`: use it"));
    assert.ok(issue.includes("`````html"));
});

test("refuses an unfinished template", () => assert.equal(build(template, "plan").status, 1));
test("refuses an empty agent plan", () => assert.equal(build(filled, " ").status, 1));
test("refuses a short base commit", () => assert.equal(build(filled, "plan", "abc").status, 1));
test("refuses an issue GitHub would reject", () =>
    assert.equal(build(filled, "x".repeat(66000)).status, 1));
test("refuses a line GitLab would run as a command", () => {
    assert.equal(build(filled, "Plan\n/close").status, 1);
    assert.equal(build(filled, "Plan\n`/close` is fine").status, 0);
    assert.equal(build(filled, "````md\n```\n/close\n```\n````").status, 0);
});
test("refuses remote content", () =>
    assert.equal(build(filled + '<img src="https://example.com/a.png">', "plan").status, 1));
