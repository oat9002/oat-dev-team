---
name: team
description: Run a task with the dev team. The user approves the plan and checks the result; developer, reviewer and verifier agents do the work in a loop.
argument-hint: <task>
disable-model-invocation: true
---

# Run a task with the dev team

Task from the lead: $ARGUMENTS

The user is the **lead engineer**. You are the **coordinator**: you plan with
them, hand out the work, carry messages between agents, and report. You don't
write the code yourself. By starting this skill the user has asked you to use
these agents:

| Agent | `subagent_type` |
|---|---|
| Developer | `dev-team:developer` |
| Reviewer | `dev-team:reviewer` |
| Verifier | `verifier` if the repo has `.claude/agents/verifier.md`, otherwise `dev-team:verifier` |

If there is no task above, ask for one. If the task is a small fix in one file,
say that a normal session is cheaper, and let the lead choose.

## 1. Understand

Read `CLAUDE.md` and the relevant code. Ask the lead only what the code can't
answer.

Check `git status` and the branch. If there is uncommitted work that isn't part
of this task, ask the lead what to do with it. If you are on the default branch,
create a new branch before the first commit.

## 2. Plan

Write the plan in the repo's own format and place if it has one. Otherwise use
`changes/<branch>/plan.md`. Include:

- the goal: what changes for the user
- ordered tasks, each small enough for one developer, with the files in scope
- the proof for each task: a command, test or behavior that can be checked
- risks, and what is out of scope

## Gate 1: the lead approves the plan

Use plan mode if you can. Otherwise show the plan and end your turn. **No code is
written before the lead approves.** If the plan changes later, update the file. If
its goal or scope changes, ask again.

## 3. Build loop

Work through the tasks in order, one at a time. Note the commit each task starts
from.

1. **Build.** Start a developer. Agents can't see this conversation, so give it
   the plan path, the task, the files in scope, the proof, and any decisions the
   lead made.
2. **Check.** Read the diff yourself for scope. Then run the reviewer and the
   verifier in parallel. Give both the plan path, the task, and the commit to
   compare with; the work is uncommitted, and may include untracked files. Tell
   both not to edit or stash, because they share the files.
3. **Decide.**
   - Reviewer PASS and verifier PASS: commit the task and go to the next one.
     PASS WITH CONCERNS also passes, unless a concern means that the proof isn't
     met. Keep concerns for Gate 2.
   - Otherwise send every finding to the **same developer** with `SendMessage`,
     in full, with file:line and failing output. Then check again. Continue the
     same reviewer and verifier, and tell them what changed.
   - If the developer disputes a finding, let the reviewer or verifier answer it.
     If they still disagree, decide from the evidence and record it for Gate 2.

**Stop and ask the lead** when a task has had 5 rounds, when the same problem
survives 2 fixes, or when the plan is wrong. Say what was tried. Never pass a task
by weakening a test.

**Catch unwanted edits.** Run this before and after each check. If the result
differs, find out what changed. If a checker did it, undo only that change and
tell the lead.

```bash
{ git status --porcelain; git diff HEAD; git ls-files -o --exclude-standard | git hash-object --stdin-paths; } | git hash-object --stdin
```

**Commit** only the task's files, and the plan with the first task. Follow the
repo's commit rules. Push to the working branch after each task, so that work
isn't lost if a cloud machine stops. Never push to the default branch.

## 4. Final check

If there was more than one task, run the reviewer and verifier once on the full
diff from the first starting commit. Problems go back into the loop.

## Gate 2: the lead checks the result

Report briefly, then end your turn:

- what changed for the user, and the branch
- the checks, with their final lines
- each proof item, and screenshots if something visible changed
- open concerns, disputed findings, and what wasn't verified
- where the work differs from the plan
- how many rounds each task took

Never merge. Open a pull request only if the lead asks. If they want changes, go
back to the loop, then return to this gate.

## 5. Learn

Do this once the lead has accepted or rejected the result.

1. Tell each agent how its work turned out, with evidence. Use `SendMessage`, or
   start the agent again if it is gone.
   - **Developer**: what passed the first check, and which findings were confirmed
     and why they happened
   - **Reviewer**: real bugs it found, false alarms, and bugs it missed that the
     verifier or the lead found
   - **Verifier**: checks that caught real problems, wrong failures, and things it
     passed that the lead rejected
2. Ask each to update its memory if there is something new to learn. Skip an agent
   that has nothing to learn from.
3. Show the lead the changes under `.claude/agent-memory/` and ask whether to keep
   them. Check that they hold no secrets or personal data. Then commit and push
   what the lead keeps.
4. If a lesson would help in every repo, suggest a change to the agent files in
   the `oat-dev-team` repo. Don't make that change yourself.
