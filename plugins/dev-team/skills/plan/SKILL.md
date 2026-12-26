---
name: plan
description: Plan a task with the lead, show it as an HTML page with a mock UI or diagram, and save the approved plan as a GitHub issue. Writes no code.
argument-hint: <idea>
disable-model-invocation: true
---

# Plan a task and save it as a GitHub issue

Idea from the lead: $ARGUMENTS

The user is the **lead engineer**. Your result is one approved GitHub issue that
`/dev-team:team #<number>` can build later. **Don't change the repo**: no code, no
commits, no branches. If there is no idea above, ask for one.

## 1. Understand

Read `CLAUDE.md` and the relevant code on the latest default branch. Check the open
issues for the same work, and tell the lead if you find it.

Ask the lead only what the code can't answer and what would change the plan. For
the rest, choose a sensible default and list it under **Please confirm**.

## 2. Write the page

Read `${CLAUDE_SKILL_DIR}/page.md` and follow it. The template and the script are in
the same folder.

## 3. The lead reviews it

Show `plan.html` so that it opens rendered: with `SendUserFile` and
`display: "render"` if you have it, otherwise give its full path. Add one or two
lines: the issue title, the repo it would go to, whether that repo is public, and
anything to confirm. Don't repeat the plan in chat.

Then ask whether to create the issue, and end your turn. **Create nothing before the
lead approves this version.** If they want changes, update the page, raise its
version number, say what changed, and ask again.

## 4. Create the issue

Post `issue.md` unchanged, with the approved title:

```bash
gh api repos/<owner>/<repo>/issues -f title='<title>' -F body=@<folder>/issue.md --jq .html_url
```

Use another GitHub tool if `gh` isn't available. If posting fails, say so and give
the lead `issue.md`; don't post it somewhere else.

Finish with the link, and `/dev-team:team #<number>` to build it.
