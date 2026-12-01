# Contributing to MediCare

This guide covers the whole Git and GitHub workflow, from cloning the repo to getting your change merged. It's written for `client-side`, but every MediCare repo works the same way. Just swap in the repo name.

**Contents**

1. [Set up the workspace (first time only)](#1-set-up-the-workspace-first-time-only)
2. [Get the latest `main`](#2-get-the-latest-main)
3. [Create a branch](#3-create-a-branch)
4. [Make and check your changes](#4-make-and-check-your-changes)
5. [Commit](#5-commit)
6. [Push your branch](#6-push-your-branch)
7. [Open a pull request](#7-open-a-pull-request)
8. [Keep your branch up to date with `main`](#8-keep-your-branch-up-to-date-with-main)
9. [Respond to review](#9-respond-to-review)
10. [Merge and clean up](#10-merge-and-clean-up)
11. [Fixing common problems](#11-fixing-common-problems)
12. [Cheat sheet](#12-cheat-sheet)

## The rules in short

- **Never push to `main`.** It's protected; GitHub will reject it.
- **One branch per change**, created from an up-to-date `main`.
- **Every change goes through a pull request (PR).** A PR can be merged only when:
  - someone other than the last person to push has **approved** it (pushing new commits clears earlier approvals),
  - **CI passes**: the `Lint and build` check,
  - the branch is **up to date** with `main`, and
  - every review conversation is **resolved**.
- PRs are **squash-merged**: all your commits become one commit on `main`, titled with the PR title. GitHub then deletes the branch.

## 1. Set up the workspace (first time only)

### Install the tools

| Tool | Why |
|---|---|
| [Git](https://git-scm.com) | Version control |
| A GitHub account with access to the [`medica-health`](https://github.com/medica-health) org | To push branches and open PRs. Ask a maintainer for access. |
| [Bun](https://bun.sh) 1.3+ | Runs `client-side` and `express-api` |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | Runs the databases and APIs locally |
| [GitHub CLI](https://cli.github.com) (`gh`), optional | Lets you open and check PRs from the terminal |

### Tell Git who you are

Commits are credited to this name and email. Use the email on your GitHub account:

```bash
git config --global user.name  "Your Name"
git config --global user.email "you@example.com"
```

On Windows, also run this so line endings match the Linux containers and CI:

```bash
git config --global core.autocrlf input
```

### Sign in to GitHub

The first time you push, Git asks you to sign in. On Windows, Git Credential Manager opens a browser window. If you have the GitHub CLI, you can sign in up front instead:

```bash
gh auth login
```

### Clone the repos

The repos sit side by side in one workspace folder. The full-stack Compose file expects that layout.

```bash
mkdir medicare && cd medicare

git clone https://github.com/medica-health/.github.git
git clone https://github.com/medica-health/client-side.git
git clone https://github.com/medica-health/spring-api.git
git clone https://github.com/medica-health/express-api.git
git clone https://github.com/medica-health/receptionist.git
```

The workspace folder itself is **not** a Git repo. Each subfolder is its own repo, so always `cd` into the right one before running Git commands.

```bash
cd client-side
bun install
cp .env.example .env.local
```

Check that everything is connected:

```bash
git remote -v      # origin  https://github.com/medica-health/client-side.git
git branch         # * main
```

## 2. Get the latest `main`

Do this **every time** before you start something new, so your branch starts from the newest code:

```bash
git checkout main
git pull origin main
```

If `git pull` complains about local changes, see [I have uncommitted changes and need to switch branches](#i-have-uncommitted-changes-and-need-to-switch-branches).

## 3. Create a branch

Name the branch `<type>/<short-description>`, adding the issue number if there is one:

```bash
git checkout -b feature/14-login-page
```

| Prefix | Use for | Example |
|---|---|---|
| `feature/` | New functionality | `feature/14-login-page` |
| `fix/` | Bug fixes | `fix/slot-picker-timezone` |
| `chore/` | Dependencies, config, tooling | `chore/add-shadcn` |
| `docs/` | Documentation only | `docs/contributing-guide` |
| `refactor/` | Code changes that don't change behaviour | `refactor/api-client` |

Use lower-case words separated by hyphens. Keep each branch to **one topic**. Small PRs get reviewed and merged faster.

To check which branch you're on:

```bash
git branch --show-current
```

## 4. Make and check your changes

Write your code, then run the same checks CI runs. A PR can't merge until they pass, so it's faster to catch problems locally:

```bash
bun run lint
bun run build
```

Also open the app (`bun dev`) and try your change in the browser.

Before you commit:

- **No secrets.** Never commit `.env`, `.env.local`, API keys or passwords. `.gitignore` already covers them; don't force-add them.
- **New environment variable?** Add it to `.env.example`, `docker-compose.yml` and `.github/docker-compose.yml`.
- **API changes** belong in `spring-api` or `express-api`. Open a PR there too, and link the two PRs.

## 5. Commit

### See what changed

```bash
git status          # which files changed
git diff            # the changes themselves
```

### Stage and commit

Add specific files, not everything at once, so you don't commit something by accident:

```bash
git add "app/(auth)/login/page.tsx" components/ui/button.tsx
git commit -m "Add login form"
```

Put quotes around paths that contain brackets, like `(auth)`. Otherwise Bash treats them as special characters.

`git add .` stages everything in the current folder, so run `git status` first and check the list.

Made a mistake while staging?

```bash
git restore --staged <file>   # unstage a file and keep the changes
```

### Writing good commit messages

- Use the **imperative mood**, as if giving an order: "Add login form", not "Added login form" or "adds login form".
- Keep the first line to about **50 characters**, with no full stop at the end.
- If it needs explaining, add a body after a blank line that says **why**, not just what:

```bash
git commit -m "Store tokens in httpOnly cookies" -m "Keeps the JWT out of browser JavaScript, so an XSS bug can't steal it."
```

Prefer several small commits over one big one. They all get squashed into one commit when the PR is merged, so don't worry about having many.

## 6. Push your branch

The first push creates the branch on GitHub and links it to your local branch (`-u`):

```bash
git push -u origin feature/14-login-page
```

After that, a plain `git push` is enough.

## 7. Open a pull request

### On the GitHub website

1. Go to <https://github.com/medica-health/client-side>. After a push, a yellow **Compare & pull request** banner appears; click it. If it doesn't, go to **Pull requests → New pull request**.
2. Set **base: `main`** and **compare: your branch**.
3. Write a clear **title**. It becomes the commit message on `main`, so use the imperative mood: "Add login page".
4. Fill in the **description**. The org PR template pre-fills it:
   - **What and why**: what the PR changes and why.
   - **Closes #14**: links the issue and closes it when the PR merges.
   - **How to test**: steps a reviewer can follow.
   - **Screenshots** for any UI change.
   - **Related PRs** in other repos.
   - Tick the **checklist**.
5. Add a **reviewer** on the right-hand side.
6. Click **Create pull request**. If the work isn't finished but you want early feedback, use the arrow next to the button and choose **Create draft pull request**.

### Or from the terminal

```bash
gh pr create --base main --fill          # title and body from your commits
gh pr create --base main --draft         # open as a draft
gh pr view --web                         # open the PR in the browser
gh pr checks                             # see CI status
```

### After you open it

CI starts automatically. Check the **Checks** section at the bottom of the PR. A red ✗ means something failed: click **Details** to see the log, fix it locally, commit and push again. The PR updates by itself.

## 8. Keep your branch up to date with `main`

While you work, other PRs get merged and `main` moves ahead. GitHub won't let you merge until your branch includes those changes. You'll see **"This branch is out-of-date with the base branch"** on the PR.

### Step 1: update your local `main`

```bash
git checkout main
git pull origin main
git checkout feature/14-login-page
```

Or, without leaving your branch:

```bash
git fetch origin
```

`git fetch` downloads the latest commits from GitHub into `origin/main` without touching your files. `git pull` does a fetch and then updates your current branch.

### Step 2: bring the changes into your branch

There are two ways to do this. Pick one.

#### Option A: rebase (recommended)

Rebasing replays your commits on top of the newest `main`, as if you had started your branch today. It keeps history straight.

```bash
git fetch origin
git rebase origin/main
```

If there are no conflicts, you're done. Because rebasing rewrites your branch's commits, a normal push is now rejected. Push with:

```bash
git push --force-with-lease
```

`--force-with-lease` only overwrites the branch if nobody else has pushed to it since your last pull. **Only ever force-push your own branch, never `main`** (GitHub blocks that anyway).

#### Option B: merge

Merging adds a "merge commit" to your branch that brings in `main`. It doesn't rewrite anything, so a normal push works. This is the safer choice if someone else is also pushing to your branch.

```bash
git fetch origin
git merge origin/main
git push
```

Either way, the PR is squash-merged at the end, so `main` stays clean.

#### Option C: the GitHub button

If there are no conflicts, the PR page shows an **Update branch** button that does the merge for you on GitHub. Afterwards, run `git pull` locally to get the result.

### Resolving conflicts

A conflict happens when you and someone else changed the same lines. Git stops and marks the files:

```bash
git status          # files under "both modified" have conflicts
```

Open each file. You'll see blocks like this:

```
<<<<<<< HEAD
  return <Button variant="default">Log in</Button>;
=======
  return <Button variant="secondary">Sign in</Button>;
>>>>>>> your commit
```

The part above `=======` is one version and the part below is the other. Edit the block so it holds the correct final code, which may combine both, and **delete the `<<<<<<<`, `=======` and `>>>>>>>` lines**. VS Code has **Accept Current / Accept Incoming / Accept Both** buttons above each block.

Then mark the files as resolved and carry on:

```bash
git add <file>

# if you were rebasing:
git rebase --continue         # may stop again at the next commit; repeat
# if you were merging:
git commit
```

Run `bun run lint` and `bun run build` again, then push (`--force-with-lease` after a rebase).

To give up and go back to how things were before:

```bash
git rebase --abort     # or: git merge --abort
```

## 9. Respond to review

- Read each comment. Either push a fix or reply explaining why you'd leave it as it is.
- Push fixes to the **same branch**. The PR updates automatically; don't open a new PR.
  ```bash
  git add <files>
  git commit -m "Address review: validate email before submit"
  git push
  ```
- Click **Resolve conversation** once a point is dealt with. All conversations must be resolved before merging.
- Pushing new commits **clears existing approvals**, so ask the reviewer to look again ("Re-request review", the 🔄 icon next to their name).

**Reviewing someone else's PR?** Check that it works (pull the branch and run it), follows the existing patterns, includes no secrets, and that the description says how to test it. Use **Approve** or **Request changes** in the **Files changed** tab.

To try someone else's branch locally:

```bash
git fetch origin
git checkout feature/15-doctor-search      # Git creates a local copy of the remote branch
# or: gh pr checkout 15
```

## 10. Merge and clean up

When the PR has an approval, CI is green, the branch is up to date and all conversations are resolved:

1. Click **Squash and merge**. That's the only option enabled.
2. Check the commit title (the PR title) and click **Confirm squash and merge**.
3. GitHub deletes the branch on GitHub automatically.

Then tidy up your machine:

```bash
git checkout main
git pull origin main
git branch -D feature/14-login-page   # delete your local copy of the branch
git fetch --prune                      # forget remote branches that were deleted on GitHub
```

You need `-D` (capital D) because after a squash merge, Git doesn't recognize your branch as merged.

**Start every new piece of work from step 2.** Don't keep committing to a branch that's already been merged. Its commits are now squashed into `main`, and reusing the branch leads to confusing conflicts.

## 11. Fixing common problems

### I committed to `main` by mistake

You haven't pushed, because GitHub would reject it. Move the commits onto a new branch, then reset `main`:

```bash
git branch feature/my-change          # new branch pointing at your commits
git reset --hard origin/main          # put local main back to match GitHub
git checkout feature/my-change
```

`reset --hard` throws away uncommitted changes. Commit or stash them first.

### I have uncommitted changes and need to switch branches

Put them aside with `stash`, then bring them back later:

```bash
git stash                 # save and clear your changes
git checkout main
# ...
git checkout feature/14-login-page
git stash pop             # bring them back
```

### I started work on the wrong branch (not committed yet)

Uncommitted changes come with you when you create a branch:

```bash
git checkout -b feature/the-right-branch
```

### Fix the last commit message, or add a forgotten file

Only do this for a commit you **haven't pushed yet**:

```bash
git add forgotten-file.tsx
git commit --amend -m "Better message"
```

If you've already pushed it, make a new commit instead. It's all squashed at merge time anyway.

### Undo changes to a file

```bash
git restore path/to/file          # discard uncommitted changes to one file (can't be undone)
```

### Undo a commit that's already pushed

```bash
git revert <commit-sha>           # makes a new commit that reverses it
git push
```

### My push was rejected

- **"Updates were rejected because the remote contains work that you do not have"**: someone else pushed to your branch. Run `git pull --rebase`, then push again.
- **"Updates were rejected because the tip of your current branch is behind"** after a rebase: use `git push --force-with-lease`.
- **"protected branch" / "GH006"**: you're pushing to `main`. Create a branch instead (see [I committed to `main` by mistake](#i-committed-to-main-by-mistake)).
- **403 / "Permission denied"**: you aren't signed in, or don't have access to the org. Run `gh auth login`, or ask a maintainer.

### CI failed

Open **Details** next to the failed check on the PR. It's almost always the linter or a build error. Run `bun run lint` and `bun run build` locally, fix the problem, commit and push.

### I'm working from a fork

If you don't have write access, fork the repo on GitHub and clone your fork. Add the original repo as `upstream` so you can stay up to date:

```bash
git remote add upstream https://github.com/medica-health/client-side.git

# update your main from the original repo:
git checkout main
git fetch upstream
git merge upstream/main
git push origin main                  # update your fork on GitHub too

# update your branch:
git checkout feature/14-login-page
git rebase upstream/main
git push --force-with-lease
```

Open PRs from your fork's branch into `medica-health/client-side` `main`.

## 12. Cheat sheet

```bash
# Start new work
git checkout main
git pull origin main
git checkout -b feature/<issue>-<description>

# Save work
git status
git add <files>
git commit -m "Describe the change"
git push -u origin <branch>            # first push; later just: git push

# Open a PR
gh pr create --base main --fill        # or use the GitHub website

# Update your branch with the latest main
git fetch origin
git rebase origin/main                 # fix conflicts → git add → git rebase --continue
git push --force-with-lease

# After the PR is merged
git checkout main
git pull origin main
git branch -D <branch>
git fetch --prune

# Handy
git log --oneline -10                  # recent commits
git branch -a                          # all branches, local and remote
git stash / git stash pop              # put changes aside / bring them back
```
