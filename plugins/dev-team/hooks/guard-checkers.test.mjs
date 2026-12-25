// Run with: node --test plugins/dev-team/hooks/guard-checkers.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const hook = fileURLToPath(new URL("./guard-checkers.mjs", import.meta.url));

function run(agent_type, file_path) {
    return spawnSync("node", [hook], {
        input: JSON.stringify({ agent_type, cwd: "/repo", tool_input: { file_path } }),
        env: { ...process.env, CLAUDE_PROJECT_DIR: "/repo" },
        encoding: "utf8",
    }).status;
}

const cases = [
    ["reviewer cannot edit source", "dev-team:reviewer", "/repo/src/a.ts", 2],
    ["verifier cannot edit source", "dev-team:verifier", "/repo/src/a.ts", 2],
    ["a project's own verifier cannot edit source", "verifier", "/repo/src/a.ts", 2],
    ["relative paths are blocked too", "dev-team:reviewer", "src/a.ts", 2],
    ["a missing path is blocked", "dev-team:reviewer", undefined, 2],
    [
        "reviewer can edit its memory",
        "dev-team:reviewer",
        "/repo/.claude/agent-memory/dev-team-reviewer/MEMORY.md",
        0,
    ],
    [
        "a project's own verifier can edit its memory",
        "verifier",
        "/repo/.claude/agent-memory/verifier/MEMORY.md",
        0,
    ],
    [
        "reviewer cannot edit another agent's memory",
        "dev-team:reviewer",
        "/repo/.claude/agent-memory/dev-team-developer/MEMORY.md",
        2,
    ],
    [
        "reviewer cannot escape its memory folder",
        "dev-team:reviewer",
        "/repo/.claude/agent-memory/dev-team-reviewer/../../settings.json",
        2,
    ],
    ["developer can edit source", "dev-team:developer", "/repo/src/a.ts", 0],
    ["the main session can edit source", undefined, "/repo/src/a.ts", 0],
];

for (const [name, agent, file, status] of cases) {
    test(name, () => assert.equal(run(agent, file), status));
}
