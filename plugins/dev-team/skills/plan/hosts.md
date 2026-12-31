# GitHub and GitLab

Run `git remote get-url origin` to see where the repo lives. `github.com` is GitHub
and `gitlab.com` is GitLab. For a company's own server, see which of `gh auth status`
and `glab auth status` lists that host, or ask the lead. If there is no remote, tell
the lead that there is nowhere to create an issue.

Run the commands inside the repo. On GitLab, `:fullpath` fills in the project, and
glab takes the server from the remote. On GitHub, fill in `<owner>/<repo>`.

| | GitHub | GitLab |
|---|---|---|
| Project and visibility | `gh api repos/<owner>/<repo>` | `glab api projects/:fullpath` |
| Open issues | `gh api 'repos/<owner>/<repo>/issues?state=open&per_page=100'` (it lists pull requests too) | `glab api 'projects/:fullpath/issues?state=opened&per_page=100'` |
| Create an issue | `gh api repos/<owner>/<repo>/issues -f title='<title>' -F body=@<folder>/issue.md` | `glab api projects/:fullpath/issues -f title='<title>' -F description=@<folder>/issue.md` |
| Read an issue | `gh api repos/<owner>/<repo>/issues/<number>` | `glab api projects/:fullpath/issues/<number>` |
| Update an issue | `gh api repos/<owner>/<repo>/issues/<number> -X PATCH -F body=@<folder>/issue.md` | `glab api projects/:fullpath/issues/<number> -X PUT -F description=@<folder>/issue.md` |
| Comments on an issue | `gh api 'repos/<owner>/<repo>/issues/<number>/comments?per_page=100'` | `glab api 'projects/:fullpath/issues/<number>/notes?per_page=100'` |
| Upload a picture | `node <this folder>/upload-github.mjs <owner>/<repo> <picture> "<description>"` prints the Markdown | `glab api projects/:fullpath/uploads --form file=@<picture.png>` returns it as `markdown` |
| Close an issue | `gh api repos/<owner>/<repo>/issues/<number> -X PATCH -f state=closed -f state_reason=completed` | `glab api projects/:fullpath/issues/<number> -X PUT -f state_event=close` |
| Who you are | `gh api user` | `glab api user` |

For a pull request (GitHub) or merge request (GitLab), where `<n>` is its number:

| | GitHub, after `gh api repos/<owner>/<repo>/` | GitLab, after `glab api projects/:fullpath/` |
|---|---|---|
| Find it by branch | `'pulls?state=open&head=<owner>:<branch>'` | `'merge_requests?state=opened&source_branch=<branch>'` |
| Read it | `pulls/<n>` | `merge_requests/<n>` |
| Comments on lines | `'pulls/<n>/comments?per_page=100'` | `'merge_requests/<n>/discussions?per_page=100'` (all comments) |
| General comments | `'issues/<n>/comments?per_page=100'` and `'pulls/<n>/reviews?per_page=100'` | in the same list |
| Reply in a thread | `pulls/<n>/comments/<first comment id>/replies -F body=@<file>` | `merge_requests/<n>/discussions/<discussion id>/notes -F body=@<file>` |
| General reply | `issues/<n>/comments -F body=@<file>` | reply in its discussion, as above |
| Checks | `commits/<head commit>/check-runs` | `merge_requests/<n>/pipelines`, then `pipelines/<id>/jobs` |
| Create it | `pulls -f title='<title>' -f head=<branch> -f base=<base> -F body=@<file>` | `merge_requests -f title='<title>' -f source_branch=<branch> -f target_branch=<base> -F description=@<file>` |
| Update the description | `pulls/<n> -X PATCH -F body=@<file>` | `merge_requests/<n> -X PUT -F description=@<file>` |

If a list has 100 items, read the next page with `&page=2`.

**Is a thread resolved?** On GitLab, see `resolved` on its notes, and skip notes with
`system: true`. On GitHub, use `gh api graphql` with
`pullRequest.reviewThreads.nodes { isResolved comments(first: 1) { nodes { databaseId } } }`.
A Claude cloud session refuses GraphQL; use `pulls/<n>/ccr/review_threads` there.

The answers use different names:

| | GitHub | GitLab |
|---|---|---|
| Issue text | `body` | `description` |
| Issue number | `number` | `iid` (not `id`) |
| Issue link | `html_url` | `web_url` |
| Issue author | `user.login` | `author.username` |
| Your account | `login` | `username` |
| Comment text | `body` | `body` |
| Request to merge a branch | pull request | merge request |

On GitLab, a comment line that starts with a slash and a word, such as `/close`, runs
as a command. Never start a line that way outside a code block.

`Closes #<number>` in the description of a pull request or merge request closes the
issue when it is merged into the default branch, on both. It doesn't after a merge into
another branch, and a GitLab project can turn it off, so check the issue after the merge.

## GitLab through the claude.ai connector

If you have tools such as `mcp__gitlab__get_merge_request`, you can use them instead of
glab. They may be deferred: search for them first.

| To | Tool |
|---|---|
| Find out who you are | `get_user` with `me: true` |
| Check the project and its visibility | `get_project` |
| List or read issues | `list_work_items`, `get_work_item` |
| Create an issue | `save_work_item` with `type_name: "Issue"` |
| Update an issue | `save_work_item` with `work_item_iid` and `description` |
| Close an issue | `save_work_item` with `work_item_iid` and `state: "closed"` |
| Find a merge request by branch | `list_merge_requests`, then compare `sourceBranch` |
| Read a merge request, its threads and pipelines | `get_merge_request` with `include: ["discussions", "pipelines"]` |
| Read a failed job | `get_pipeline` with `include: ["jobs"]`, then `get_job` with `include: ["log"]` |
| Reply in a thread | `save_note` with `discussion_id` |
| Create a merge request or update its description | `save_merge_request` |

Field names differ from the table above, such as `webUrl` for the link. The tools refuse
any text with a line that starts with `/`, which includes CSS comments in a mock.

**Never store a picture on a branch.** It belongs in the issue, pull request or comment
itself. A Claude cloud session can't upload one to GitHub yet, because its GitHub access
refuses files. Try once per session. If it is refused, don't look for another way: write
"Picture to add: `<file name>`" where it belongs, send the file to the lead in the chat, and
ask them to edit the issue or pull request and drag it onto that line.

**The connector can't upload pictures.** Send them to the lead in the chat, and say in the
issue that they are there.

**The connector doesn't give git access.** You can plan with it, by reading files with
`get_repository_file` and `list_repository_tree`. To build or fix, you need a checkout
that you can run checks in and push from. If there is none, tell the lead to run this on
their computer. Don't commit unchecked code with the connector's commit tool.

## If the command line tool is missing or not signed in

Use another tool for that host if you have one. For GitLab without glab, use its API
with `curl`: `https://<host>/api/v4/projects/<path>/issues`, with each `/` in the
path written as `%2F`, and `--data-urlencode description@<folder>/issue.md`.

If you have no access, tell the lead what is missing and stop there. They sign in with
`gh auth login` or `glab auth login`, or add an access token to the cloud
environment's settings. **Never ask for a token in the chat**, and never print one.
