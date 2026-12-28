#!/usr/bin/env node
// Usage: node build-plan.mjs <folder> <base-commit>
// Reads  <folder>/draft.html (the filled template) and <folder>/agent-plan.md.
// Writes <folder>/plan.html (the page the lead reviews) and <folder>/issue.md
// (the GitHub or GitLab issue), so that both always hold the same plan.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const [folder, base] = process.argv.slice(2);
const fail = (message) => {
    console.error(message);
    process.exit(1);
};
if (!folder || !/^[0-9a-f]{40}$/.test(base ?? "")) {
    fail("Usage: node build-plan.mjs <folder> <full base commit id>");
}

const draft = readFileSync(path.join(folder, "draft.html"), "utf8");
const agentPlan = readFileSync(path.join(folder, "agent-plan.md"), "utf8").trim();

const SLOT = "<!-- agent-plan -->";
if (/\[\[FILL/.test(draft + agentPlan)) fail("Some [[FILL: …]] markers are still in the plan.");
if (!draft.includes(SLOT)) fail(`draft.html has lost its "${SLOT}" line.`);
if (!agentPlan) fail("agent-plan.md is empty.");
if (/<(script|link|iframe)\b|\b(src|href)\s*=\s*["']?(https?:)?\/\//i.test(draft)) {
    fail("draft.html must not use scripts, frames or anything loaded from another site.");
}

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unescape = (s) =>
    s
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&");

// Only handles the simple tags the template allows in these blocks.
function toMarkdown(id, tag) {
    const html = draft.match(new RegExp(`<${tag} id="${id}">([\\s\\S]*?)</${tag}>`))?.[1];
    if (!html) return "";
    const text = html
        .replace(/\s+/g, " ")
        .replace(/<\/?code>/g, "`")
        .replace(/<\/?(strong|b)>/g, "**")
        .replace(/<li>\s*/g, "\n- ")
        .replace(/<\/p>/g, "\n\n")
        .replace(/<[^>]+>/g, "");
    return unescape(text)
        .split("\n")
        .map((line) => line.trim())
        .join("\n")
        .trim();
}

const summary = toMarkdown("summary", "div");
const files = toMarkdown("files", "ul");
if (!summary || !files) fail('draft.html needs both the "summary" and the "files" block.');
const decisions = toMarkdown("decisions", "ul");
const mocks = [...draft.matchAll(/<template shadowrootmode="open">([\s\S]*?)<\/template>/g)];

const issue = [
    `<!-- dev-team-plan base:${base} -->`,
    "# For review",
    summary,
    `**Files that change**\n\n${files}`,
    decisions && `**Confirmed by the lead**\n\n${decisions}`,
    "# For the agents",
    agentPlan,
    mocks.length > 0 &&
        "<details>\n<summary>Approved mock UI (HTML source, last one is the target)</summary>\n\n" +
            mocks.map((m) => "`````html\n" + m[1].trim() + "\n`````").join("\n\n") +
            "\n\n</details>",
]
    .filter(Boolean)
    .join("\n\n");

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

// GitHub refuses a longer issue body. GitLab allows more, but this is long enough.
if (issue.length > 65000) {
    fail(`The issue would be ${issue.length} characters; GitHub allows 65536. Split the work.`);
}

writeFileSync(
    path.join(folder, "plan.html"),
    draft.replace(SLOT, () => escape(agentPlan))
);
writeFileSync(path.join(folder, "issue.md"), issue + "\n");
console.log(`Wrote plan.html and issue.md (${issue.length} characters) in ${folder}`);
