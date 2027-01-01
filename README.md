# oat-dev-team

A software engineering team for [Claude Code](https://code.claude.com/docs),
shared by many repos. You are the lead engineer: you approve the plan and merge
the result. The agents do the work in between.

```
you: task -> issue -> YOU APPROVE
                        |
     developer builds -> reviewer + verifier check -> both pass? -> next task
           ^                                              | no
           +---------------- findings to fix <------------+
                        |
     agents save what they learned -> pull request -> YOU MERGE
```

| Agent | Job |
|---|---|
| `developer` | Builds one task from the plan, with tests |
| `reviewer` | Looks for bugs, missed cases and broken conventions |
| `verifier` | Runs the checks and tests the result against the plan |
| `researcher` | Looks things up on the internet, with sources |

The developer runs on Sonnet, the reviewer and verifier on
Opus, and the researcher on Haiku. `/dev-team:plan` asks for Opus too, but
Claude Code applies that only to the turn that runs the command, and may skip it in auto
mode. Start the session on Opus to be sure. The main session keeps its own model, and so does a
repo's own `verifier` unless its file sets one. To change a model, edit `model:` at the top of the file.

## Turn it on

**Claude Code in the cloud** loads plugins from your claude.ai account, not from a
repo's settings. Save this plugin to your account, and it works in all your repos:

1. Ask Claude, in a session with this repo, to send you `plugins/dev-team` as a
   `dev-team.plugin` file.
2. Press **Save plugin** on the file's card. Do this again after each change here.

**On your own computer**, run:

```
/plugin install dev-team --marketplace oat9002/oat-dev-team
```

Each project repo also needs:

- a `CLAUDE.md` with its test, lint and build commands and its rules, because the
  agents know nothing about any project. `/init` writes a first draft.
- this in `.claude/settings.json`, so that the agents can save what they learn.
  Cloud sessions turn agent memory off by default. It also turns on Claude's own
  auto memory for the main session in that repo.

  ```json
  { "env": { "CLAUDE_CODE_DISABLE_AUTO_MEMORY": "0" } }
  ```

## Use it

| Command | What it does |
|---|---|
| `/dev-team:plan <idea>` | Creates an issue with the plan, without asking first. You review it on the issue page. |
| `/dev-team:implement #<issue>` | Approves the plan in that issue and builds it |
| `/dev-team:implement <task>` | The same as `/dev-team:plan`, for a new task |
| `/dev-team:implement <PR or MR link>` | Handles the comments and failing checks on an open pull or merge request |

After the plan is posted, tell Claude in the chat what to change, and it updates the issue.
Say **approve**, and it starts to build. Comments on the issue don't approve anything.

The issue has two sections. The first is for you: a short summary, pictures of the screen
for a UI task or diagrams for a backend task, and the files that change. The second has the
full detail for the agents. In a public repo, the issue is public.

Pictures are uploaded into the issue, pull request or merge request itself. A cloud session
can't do this on GitHub yet, so it sends you the pictures in the chat, and you drag them in.
On your own computer it works by itself.

Between your approval and the merge, it doesn't ask about low-risk steps, such as fixing a
small problem that the reviewer found. It does them and tells you. It still asks before it
changes what you approved, does something that can't easily be undone, or touches secrets,
permissions or security. It tells you about problems outside the task, but doesn't fix
them.

Use the team for work with several steps. For a small fix, a normal session is
faster and cheaper.

## Comments on a pull or merge request

When everything passes, `/dev-team:implement` opens a pull or merge request and looks after
it. It gives every comment one short reply in plain words:

- **Fixed**: what changed, and the commit
- **Not changed**: why it doesn't make sense, with evidence
- **Answer** or **Question**

It does this from start to end by itself: the developer fixes, the reviewer and verifier
check, then it pushes, replies and reports to you. It asks you first only when a comment
would change what you approved, or for the risky steps listed above. It pushes and replies
from your account, marked "Written by Claude Code". It never merges, and leaves threads for
the commenter to resolve.

Merging closes the issue, because the description ends with `Closes #<number>`. If you
merge into a branch other than the default, GitHub and GitLab leave the issue open. Run
the command on the merged pull or merge request, and it closes the issue.

In a Claude cloud session with a GitHub pull request, it watches for new comments and
failing checks by itself, without asking. On GitLab, on your own computer, or after the session has ended, run
`/dev-team:implement <PR or MR link>`.

## GitHub and GitLab

Your projects can be on either, including your company's own server. Claude picks the
right one from the repo's `origin` remote. It needs the matching command line tool,
signed in:

- GitHub: [`gh`](https://cli.github.com), with `gh auth login`
- GitLab: [`glab`](https://docs.gitlab.com/cli/), with `glab auth login`

For GitLab, the claude.ai GitLab connector works too, for issues, merge requests and
comments. It doesn't give git access, so in a cloud session it is enough to plan and to
read comments, but not to build. Build GitLab projects on your own computer.

## What the agents learn

Each agent keeps a short memory of what it did well and got wrong, in the project
repo under `.claude/agent-memory/dev-team-<agent>/`. Lessons come only from results and your
feedback, and are part of the pull request. Delete any line you disagree with
before you merge. In a public repo, the memory is public too.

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
node --test plugins/dev-team/hooks/guard-checkers.test.mjs plugins/dev-team/skills/plan/build-issue.test.mjs plugins/dev-team/skills/plan/upload-github.test.mjs
claude --plugin-dir plugins/dev-team
```

There is no version number, so each commit on `main` is a new version. Save the
plugin to your account again to use it in the cloud. On your own computer, run
`/plugin marketplace update oat-dev-team`.
