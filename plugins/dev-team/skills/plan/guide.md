# How to write the plan

The plan is one issue with two sections. The lead reviews the first on the issue page,
often on a phone, and should be able to judge it in about two minutes. The agents build
from the second, without this conversation.

## Make the files

Work in a temporary folder outside the repo, such as the session's scratchpad.

1. Copy `template.md` from this folder to `plan.md`. Fill in every `[[FILL: …]]`, and
   delete the parts that don't apply. Keep `<!-- mock-source -->`.
2. For a UI task, make the pictures (below).
3. Run `node <this folder>/build-issue.mjs <temporary folder> <base commit>`, with the
   full id of the default branch commit that you planned against. It checks the plan and
   writes `issue.md`.

To change the plan, edit `plan.md` or the mock and run the script again. Never edit
`issue.md`.

## Section 1: for the lead

Short and in plain words. No code, and no detail that belongs in section 2.

- **What it does**: one to three short sentences.
- **UI task: pictures of the screen**, now and after.
- **Backend task: `mermaid` diagrams**, now and after. Three to seven boxes each, drawn
  top down so that they fit a phone. Mark what changes with a thick border and the word
  "Changed", not with colour alone.
- **Both**: pictures and diagrams. **Neither**, such as tooling or docs: a diagram if it
  helps.
- **Files that change**: rough bullets, grouped where possible, eight at most.
- **Please confirm**: only real choices, three at most. Say what the plan assumes, so
  that "approve" is a complete answer.

### Pictures for a UI task

1. Write `mock-after.html`, and `mock-now.html` unless the screen is new. Plain HTML and
   CSS only: no scripts, and nothing loaded from another site.
   - Copy the app's real look: read its theme, components, icons and wording. Use
     realistic data, not "Lorem ipsum".
   - Draw a phone screen 390 px wide, centered on a light grey page 520 px wide. For a
     desktop app, use its real width.
   - Show the state that matters most. Add another picture for an empty, error or loading
     state only if the task changes it.
2. Take each picture: `node <this folder>/screenshot.mjs <mock.html> <picture.png> 520 <height>`.
   Look at it, and fix it if something is cut off or wrong.
3. Upload it as in `hosts.md`, and put the Markdown in place of `[[IMAGE: …]]`. Name the file
   `<short-title>-<now|after>-v<version>.png`. An upload can't be deleted, so check the
   picture first.

If a picture can't be uploaded, follow `hosts.md`, and also describe the screen in a few
words in the issue. When you update the issue later, keep any picture that the lead added,
unless a newer one replaces it.

## Section 2: for the agents

Everything a developer needs to build this without asking. Use these headings, at level
four (`####`):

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

For a UI task, describe spacing, states and wording that the picture can't show. The script
adds the mock's source.

Don't start a line with a slash and a word, such as `/more opens the form`, outside a
code block. GitLab can run such a line as a command. Put it in backticks.

Check every path, function and command against the code. Don't write "update as
needed": decide it here, or list it under **Please confirm**. The issue may be
public, so leave out secrets, personal data and anything from an env file.
