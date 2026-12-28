#!/usr/bin/env node
// PreToolUse hook for Edit/MultiEdit/Write/NotebookEdit.
// The reviewer and verifier only check work. Their memory setting also gives
// them edit tools, so this hook limits those tools to their own memory folder.
// Exit 2 blocks the edit, and the message on stderr goes to the agent.
// It does not cover files changed through Bash. The implement skill checks for that.
import path from "node:path";

// "verifier" is a project's own verifier, which the team uses when there is one.
const CHECKERS = new Set(["dev-team:reviewer", "dev-team:verifier", "verifier"]);

let data = "";
for await (const chunk of process.stdin) data += chunk;
const input = JSON.parse(data);

const agent = input.agent_type;
if (!CHECKERS.has(agent)) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd;
const target = input.tool_input?.file_path ?? input.tool_input?.notebook_path ?? "";
const memory = path.join(root, ".claude", "agent-memory", agent.replaceAll(":", "-"));
const rel = path.relative(memory, path.resolve(input.cwd ?? root, target));

if (!target || rel === "" || rel.startsWith("..") || path.isAbsolute(rel)) {
    console.error(
        `Blocked: ${agent} checks work and must not change it. ` +
            `Report the problem instead. You may only edit files in ${memory}.`
    );
    process.exit(2);
}
