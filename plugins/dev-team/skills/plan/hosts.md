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
| Who you are | `gh api user` | `glab api user` |

The answers use different names:

| | GitHub | GitLab |
|---|---|---|
| Issue text | `body` | `description` |
| Issue number | `number` | `iid` (not `id`) |
| Issue link | `html_url` | `web_url` |
| Issue author | `user.login` | `author.username` |
| Your account | `login` | `username` |
| Request to merge a branch | pull request | merge request |

`Closes #<number>` in the description of a pull request or merge request closes the
issue when it is merged into the default branch, on both.

## If the command line tool is missing or not signed in

Use another tool for that host if you have one. For GitLab without glab, use its API
with `curl`: `https://<host>/api/v4/projects/<path>/issues`, with each `/` in the
path written as `%2F`, and `--data-urlencode description@<folder>/issue.md`.

If you have no access, tell the lead what is missing and stop there. They sign in with
`gh auth login` or `glab auth login`, or add an access token to the cloud
environment's settings. **Never ask for a token in the chat**, and never print one.
