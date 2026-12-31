#!/usr/bin/env node
// Usage: node upload-github.mjs <owner/repo> <picture> [description]
// Uploads a picture to GitHub as an attachment, like dragging it into an issue, and prints
// its Markdown. This is the address that `gh issue create --attach` uses. An upload can't be
// deleted, so check the picture first. Needs gh, signed in with write access to the repo.
import { spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import path from "node:path";

const TYPES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
};
const MAX_BYTES = 10 * 1024 * 1024;

const fail = (message) => {
    console.error(message);
    process.exit(1);
};
const [repo, picture, description = "Picture"] = process.argv.slice(2);
if (!/^[\w.-]+\/[\w.-]+$/.test(repo ?? "") || !picture) {
    fail("Usage: node upload-github.mjs <owner/repo> <picture> [description]");
}
const type = TYPES[path.extname(picture).toLowerCase()];
if (!type) fail(`Only these pictures can be uploaded: ${Object.keys(TYPES).join(", ")}`);
const file = statSync(picture, { throwIfNoEntry: false });
if (!file?.isFile() || file.size === 0) fail(`${picture} is missing or empty.`);
if (file.size > MAX_BYTES) fail(`${picture} is larger than 10 MB, which GitHub refuses.`);

function gh(...args) {
    const run = spawnSync("gh", ["api", ...args], { encoding: "utf8" });
    if (run.status === 0) return run.stdout.trim();
    fail(
        `GitHub didn't take the picture from this session. Send it to the lead in the chat.\n` +
            (run.stderr || run.stdout || String(run.error)).trim(),
    );
}

const id = gh(`repos/${repo}`, "--jq", ".id");
const query = new URLSearchParams({
    name: path.basename(picture),
    content_type: type,
    repository_id: id,
});
const url = gh(
    `https://uploads.github.com/user-attachments/assets?${query}`,
    ...["-X", "POST", "-H", "Content-Type: application/octet-stream"],
    ...["--input", picture, "--jq", ".url"],
);
if (!url.startsWith("https://")) fail(`GitHub returned no link for the picture: ${url}`);
console.log(`![${description.replace(/[[\]\\\r\n]/g, " ")}](${url})`);
