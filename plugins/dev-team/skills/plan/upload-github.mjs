#!/usr/bin/env node
// Usage: node upload-github.mjs <owner/repo> <picture.png> <name.png>
// GitHub has no way to attach a picture to an issue from a script, so this saves it on
// a separate branch, "dev-team-assets", that shares no files or history with the code.
// Prints the Markdown for the picture. Needs gh.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const BRANCH = "dev-team-assets";
const [repo, png, name] = process.argv.slice(2);
if (!/^[\w.-]+\/[\w.-]+$/.test(repo ?? "") || !png || !/^[\w-]+\.png$/.test(name ?? "")) {
    console.error("Usage: node upload-github.mjs <owner/repo> <picture.png> <name.png>");
    process.exit(1);
}

function gh(method, endpoint, body, allow404 = false) {
    const args = ["api", `repos/${repo}/${endpoint}`, "-X", method];
    if (body) args.push("--input", "-");
    const run = spawnSync("gh", args, { input: body && JSON.stringify(body), encoding: "utf8" });
    if (run.status === 0) return JSON.parse(run.stdout);
    if (allow404 && /HTTP 404/.test(run.stderr)) return null;
    console.error(`Couldn't save the picture on GitHub.\n${run.stderr ?? run.error}`);
    process.exit(1);
}

if (!gh("GET", `git/ref/heads/${BRANCH}`, null, true)) {
    const tree = gh("POST", "git/trees", {
        tree: [
            {
                path: "README.md",
                mode: "100644",
                type: "blob",
                content: "Pictures used in issues made by the dev team plugin. Not part of the code.\n",
            },
        ],
    });
    const commit = gh("POST", "git/commits", {
        message: "Start a branch for issue pictures [skip ci]",
        tree: tree.sha,
        parents: [],
    });
    gh("POST", "git/refs", { ref: `refs/heads/${BRANCH}`, sha: commit.sha });
}
gh("PUT", `contents/${name}`, {
    message: `Add ${name} [skip ci]`,
    branch: BRANCH,
    content: readFileSync(png).toString("base64"),
});
console.log(`![Mock](https://github.com/${repo}/blob/${BRANCH}/${name}?raw=true)`);
