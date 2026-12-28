# How to write a plan

The plan is one HTML page with two sections. The lead reads the first, often on a
phone, and should be able to judge the plan from it in about two minutes. The
agents build from the second, without this conversation.

## Make the files

Work in a temporary folder outside the repo, such as the session's scratchpad.

1. Copy `template.html` from this folder to `draft.html` and fill in every
   `[[FILL: …]]`. Delete the blocks that don't apply, and the comments, but keep
   `<!-- agent-plan -->`.
2. Write the second section as Markdown in `agent-plan.md`.
3. Run `node <this folder>/build-plan.mjs <temporary folder> <base commit>`, with
   the full id of the default branch commit that you planned against. It writes
   `plan.html` for the lead and `issue.md` for GitHub or GitLab.
4. Look at the page before the lead does, if you have a browser: take a
   screenshot at phone width, and check that the mock and diagram are right and
   nothing is cut off.

To change the plan, edit `draft.html` or `agent-plan.md` and run the script again.
Never edit `plan.html` or `issue.md`.

## Section 1: for the lead

Short and in plain words. No code, and no detail that belongs in section 2.

- **What it does**: one to three short sentences.
- **UI task: a mock of the screen**, now and after.
  - Copy the app's real look: read its theme, components, icons and wording. Use
    realistic data, not "Lorem ipsum".
  - Show the state that matters most. Add another figure for an empty, error or
    loading state only if the task changes it.
  - Draw the size the app is designed for. Each mock is isolated, so give it its
    own `<style>`, starting with `:host { display: block }`. Plain HTML and CSS
    only: no scripts, and nothing loaded from another site.
- **Backend task: a diagram** of how it works now and after. Use the numbered flow
  in the template, and mark what changes with `class="changed"`. For something that
  isn't a sequence, such as tables or services, draw an inline SVG in a
  `<div class="diagram">`. Three to seven boxes.
- **Both**: show a mock and a diagram. **Neither**, such as tooling or docs: use the
  flow diagram if it helps, otherwise delete both.
- **Files that change**: rough bullets, grouped where possible, eight at most.
- **Please confirm**: only real choices, three at most. Say what you assumed.

Use only `p`, `ul`, `li`, `code` and `strong` inside the `summary`, `files` and
`decisions` blocks, because the script copies them to the issue.

## Section 2: for the agents

Everything a developer needs to build this without asking. Use these headings:

- **Goal**: the result, and how the lead will know it works
- **How it works now**: the relevant code, as `path:line`, and the cause for a bug
- **Decisions**: what was chosen and why, including the lead's answers
- **Tasks**: in order, each small enough for one developer. For each:
  - files to change or create, and what to change in each: functions, types,
    fields, messages, API or data contracts
  - existing code to reuse, and the project rules that apply
  - edge cases and failures, and what should happen
  - tests to write, by file and behavior
  - proof: a command and its expected result, or a behavior to check
- **Final checks**: the project's own check commands and expected results
- **Risks**
- **Out of scope**

For a backend task, add the "after" flow as a `mermaid` block, because the issue
can't show the page's diagram. For a UI task, describe spacing, states and wording
that the mock can't show; the script adds the mock's source.

Don't start a line with a slash and a word, such as `/more opens the form`, outside a
code block. GitLab can run such a line as a command. Put it in backticks.

Check every path, function and command against the code. Don't write "update as
needed": decide it here, or list it under **Please confirm**. The issue may be
public, so leave out secrets, personal data and anything from an env file.
