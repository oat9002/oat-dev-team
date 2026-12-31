// Run with: node --test plugins/dev-team/skills/plan/upload-github.test.mjs
// Uses a stand-in for gh, so nothing is uploaded.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./upload-github.mjs", import.meta.url));

function upload(name, { refuse = false, content = "x", text } = {}) {
    const dir = mkdtempSync(path.join(tmpdir(), "upload-"));
    const log = path.join(dir, "log");
    writeFileSync(log, "");
    writeFileSync(path.join(dir, name), content);
    writeFileSync(
        path.join(dir, "gh"),
        `#!/bin/sh
echo "$@" >> "${log}"
case "$2" in
  repos/*) echo 42 ;;
  *) ${refuse ? "echo 'gh: refused (HTTP 415)' >&2; exit 1" : "echo https://github.com/user-attachments/assets/abc"} ;;
esac
`,
        { mode: 0o755 },
    );
    const args = [script, "me/app", path.join(dir, name), ...(text ? [text] : [])];
    const env = { ...process.env, PATH: `${dir}:${process.env.PATH}` };
    const run = spawnSync(process.execPath, args, { encoding: "utf8", env });
    return { ...run, calls: readFileSync(log, "utf8") };
}

test("uploads the picture and prints its Markdown", () => {
    const { status, stdout, stderr, calls } = upload("a b.jpg", { text: "After [new]" });
    assert.equal(status, 0, stderr);
    assert.equal(
        stdout,
        "![After  new ](https://github.com/user-attachments/assets/abc)\n",
    );
    assert.match(calls, /assets\?name=a\+b\.jpg&content_type=image%2Fjpeg&repository_id=42 -X POST/);
});
test("says what to do when GitHub or the session refuses", () => {
    const { status, stdout, stderr } = upload("a.png", { refuse: true });
    assert.equal(status, 1);
    assert.equal(stdout, "");
    assert.match(stderr, /Send it to the lead in the chat[\s\S]*HTTP 415/);
});
test("refuses other files before calling GitHub", () => {
    for (const [name, content] of [["a.txt", "x"], ["a.png", ""]]) {
        const { status, calls } = upload(name, { content });
        assert.equal(status, 1);
        assert.equal(calls, "");
    }
});
