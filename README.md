# oat-dev-team

A software engineering team for [Claude Code](https://code.claude.com/docs),
shared by many repos. You are the lead engineer: you approve the plan and check
the result. The agents do the work in between.

```
you: task -> plan -> YOU APPROVE
                        |
     developer builds -> reviewer + verifier check -> both pass? -> next task
           ^                                              | no
           +---------------- findings to fix <------------+
                        |
                   YOU CHECK THE RESULT -> agents save what they learned
```

| Agent | Job |
|---|---|
| `developer` | Builds one task from the plan, with tests |
| `reviewer` | Looks for bugs, missed cases and broken conventions |
| `verifier` | Runs the checks and tests the result against the plan |

## Turn it on in a repo

Add this to the repo's `.claude/settings.json`, and commit it:

```json
{
    "extraKnownMarketplaces": {
        "oat-dev-team": {
            "source": { "source": "github", "repo": "oat9002/oat-dev-team" }
        }
    },
    "enabledPlugins": { "dev-team@oat-dev-team": true },
    "env": { "CLAUDE_CODE_DISABLE_AUTO_MEMORY": "0" }
}
```

The `env` line keeps agent memory on. Cloud sessions turn it off by default, and
then the agents can't save what they learn. It also turns on Claude's own auto
memory for the main session in that repo.

The repo also needs a `CLAUDE.md` with its test, lint and build commands and its
rules, because the agents know nothing about any project. `/init` writes a first
draft.

## Use it

```
/dev-team:team add a monthly budget to each category
```

Use it for work with several steps. For a small fix, a normal session is faster
and cheaper.

## What the agents learn

Each agent keeps a short memory of what it did well and got wrong, in the project
repo under `.claude/agent-memory/dev-team-<agent>/`. Lessons come only from results and your
feedback, and you see each one before it is committed. Delete any line you
disagree with. In a public repo, the memory is public too.

Finish and merge one team task before you start the next in the same repo, so that
two branches don't change the same memory file. If they conflict, keep the lessons
from both.

## Good to know

- **A repo's own `verifier` is used instead of this one.** Give it
  `memory: project` so that it learns too.
- **The reviewer and verifier can't use edit tools on your code.** A hook blocks
  them, and also blocks any project agent named `verifier`. It needs Node.js.
  It can't stop a shell command, so the skill checks for unexpected changes.

## Change the team

Everything is in `plugins/dev-team/`. Keep project names, languages and commands
out of it; those belong in each repo's `CLAUDE.md`. Check your change with:

```
claude plugin validate .
claude plugin validate plugins/dev-team
node --test plugins/dev-team/hooks/guard-checkers.test.mjs
claude --plugin-dir plugins/dev-team
```

There is no version number, so each commit on `main` is a new version. New cloud
sessions should pick it up. On your own computer, run
`/plugin marketplace update oat-dev-team`.
