#!/usr/bin/env node
// Usage: node build-issue.mjs <folder> <base-commit>
// Reads <folder>/plan.md (the filled template) and, for a UI task,
// <folder>/mock-after.html. Checks them and writes <folder>/issue.md.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const [folder, base] = process.argv.slice(2);
const fail = (message) => {
    console.error(message);
    process.exit(1);
};
if (!folder || !/^[0-9a-f]{40}$/.test(base ?? "")) {
    fail("Usage: node build-issue.mjs <folder> <full base commit id>");
}

const SLOT = "<!-- mock-source -->";
const plan = readFileSync(path.join(folder, "plan.md"), "utf8").trim();
const mockFile = path.join(folder, "mock-after.html");

const left = plan.match(/\[\[(FILL|IMAGE)[^\]]*/);
if (left) fail(`This marker is still in plan.md: ${left[0]}]]`);
for (const heading of ["## 1. For you to review", "### What it does", "### Files that change", "## 2. For the agents to build"]) {
    if (!plan.split("\n").includes(heading)) fail(`plan.md has no "${heading}" heading.`);
}
const image = plan.match(/!\[[^\]]*\]\((?!https:\/\/|\/uploads\/)[^)]*\)/);
if (image) fail(`This picture isn't uploaded, so nobody will see it: ${image[0]}`);

let mock = "";
if (existsSync(mockFile)) {
    if (!plan.includes(SLOT)) fail(`plan.md has lost its "${SLOT}" line.`);
    // CSS comments can start a line with "/", which the GitLab connector refuses.
    const html = readFileSync(mockFile, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\n\s*\n/g, "\n")
        .trim();
    mock = "#### Mock of the new screen (HTML source)\n\n`````html\n" + html + "\n`````";
}
const issue =
    `<!-- dev-team-plan base:${base} -->\n\n` + plan.replace(SLOT, () => mock).trim() + "\n";

// GitLab runs lines such as "/close" as commands, except inside code blocks.
let fence = "";
for (const line of issue.split("\n")) {
    const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
    if (mark && !fence) fence = mark;
    else if (mark && mark[0] === fence[0] && mark.length >= fence.length) fence = "";
    else if (!fence && /^\s*\/[a-z]/i.test(line)) {
        fail(`GitLab could run this line as a command. Put it in backticks: ${line.trim()}`);
    }
}
if (fence) fail("A code block in plan.md is never closed.");

// GitHub refuses a longer issue body. GitLab allows more, but this is long enough.
if (issue.length > 65000) {
    fail(`The issue would be ${issue.length} characters; GitHub allows 65536. Split the work.`);
}

writeFileSync(path.join(folder, "issue.md"), issue);
console.log(`Wrote issue.md (${issue.length} characters) in ${folder}`);
