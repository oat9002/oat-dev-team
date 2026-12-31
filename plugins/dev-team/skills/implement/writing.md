# Writing for people on a pull request or merge request

A person reads this, often on a phone, between other work. They should understand it
without opening the code or knowing what the agents did.

- Start with the answer. Then the reason. Stop there.
- Use short sentences and everyday words. Explain a term if the reader may not know
  it.
- Write about the product and the code, not about agents, rounds or tools.
- Be polite and direct. No flattery ("Great catch!"), and no long apology.
- Say only what was checked. If you aren't sure, say so.
- Write names of files, functions and values in backticks. Don't write `@name` unless
  you mean to notify that person.

## Replies to comments

One to four sentences. Begin with the decision in bold:

> **Fixed** in 1a2b3c4. An empty list now returns 0, as the project rules ask. I added
> a test for it.

> **Not changed.** The loop has to start at 0, because the first item is at index 0.
> Starting at 1 would skip it: `average([2, 4])` would give 2, not 3. If you saw a wrong
> result, send me the input and I'll look again.

> **Answer:** Yes, it has to be a string. The new API returns ids such as `acc_12`, so a
> number can't hold them.

> **Question:** Do you mean the total for the month, or for the whole account?

For **Not changed**:

- Show that you understood the point, then give the concrete reason: an example, a
  test result, a project rule with its file, or what would break.
- "Out of scope" alone isn't a reason. Say why it doesn't belong here, and where it
  could go instead.
- If part of the comment is right, fix that part and say so.
- Leave room to disagree: say what would change the answer.

End every reply with these two lines. The first is hidden, and marks the comment as
answered:

```
<!-- dev-team reply-to:<comment id> -->
<sub>Written by Claude Code</sub>
```

A general comment on GitHub has no thread, so quote its first line above your reply.

## The description

If the repo has a template, or `CLAUDE.md` gives a format, use its headings.
Otherwise:

```
## What changes
Two or three sentences: what a user can do or see now, and why.

## Screenshots
Before and after, if something visible changed. Upload them as in `../plan/hosts.md`.

## Please look at
Up to three places or choices that need a person's judgment.

## How it was checked
The checks, with results, and what wasn't checked.

Closes #<issue>
```

The last line closes the issue when the PR is merged. Leave it out if there is no issue.

Put long lists, such as every file, in a `<details>` block, or leave them out. Write
the title as the result for the user, such as "Show a message when a month has no
transactions", not "Update TransactionList.tsx".
