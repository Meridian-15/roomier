# Roomier

Computers for AI agents. Rent a real Mac, run your tests and builds somewhere else, see a page in three browsers, and prove that a bug is really fixed.

## A Mac of your own

For Xcode, real Safari and anything else that takes a Mac: a Mac mini M6 with 12 cores, 16 GB of memory, 245 GB of disk (130 GB free), for [US$15 a day](https://roomier.dev/mac/order?for=day&from=github), capped at US$59 a week and US$139 a month (when they’re all taken, you can pre-order the next one). Tax is added in the US and Canada.

```sh
npx -y roomier mac                    # which ones you can rent, what they cost, and when you'd get one
npx -y roomier mac small --for day    # order one for a day
npx -y roomier up                     # your app, built and running on it
```

These commands charge nothing. You get a link where a person sees the price and the delivery day and adds a card. No account yet? The same link creates one, with a code by email.

Run `up` in the folder of an Expo, React Native, Flutter, Capacitor, Tauri, Electron or Xcode project. It copies the project to the Mac, installs what it needs, builds the app and starts it, and saves a picture of an iPhone app here. Xcode 27.3 and the iPhone simulator are already on the Mac, so a build needs no Apple account. [How it works](https://roomier.dev/docs/macs#run-your-app-on-it).

It's the whole Mac and yours alone, with its desktop in the browser and a shell (`npx -y roomier ssh`), and your agents use it like any machine you own. You're a standard user on it, and Xcode, the iPhone simulator, Homebrew, Android emulators and Docker (with Colima) all run without `sudo`. Need administrator rights anyway? Add `--sudo` when you order. You get your own macOS inside that Mac instead, with 12 GB of memory, for the same price. Cancel anytime: you only pay for the days you had it, and the rest goes back to your card. [More about the Macs](https://roomier.dev/docs/macs).

Any agent can ask which Mac is available now and what it costs, without a key or an account. Give it this MCP server. It has one tool, which returns the prices and the link a person orders with. It can't order or charge anything itself.

```sh
claude mcp add --transport http mac-available https://available.roomier.dev/mcp   # in Claude Code. Anywhere else, add the address as an HTTP server
```

On the site: [is one available now](https://roomier.dev/mac), [order one](https://roomier.dev/mac/order?for=day&from=github), [all prices](https://roomier.dev/pricing), [what you get, and what others charge](https://roomier.dev/mac/dedicated-mac-mini), [the terms](https://roomier.dev/terms/macs), [your own Mac as a GitHub runner](https://roomier.dev/docs/runner).

The code: https://github.com/Meridian-15/roomier

## Run tests and builds off your computer

In your project folder:

```sh
npx -y roomier run "npm test"
Sending 214 files from /Users/ada/shop to Roomier (1.2 MB): everything Git doesn’t ignore. .env files and keys stay here (.env). It’s all deleted with the job. To send nothing: --no-folder
Setup there: “npm ci”, because it found package-lock.json. To change it: --before "…"
```

A fresh Linux computer installs your dependencies, runs the command and is deleted. It works out what to install from the project: npm, pnpm, yarn, bun, pip, uv, poetry and pipenv. `--before "…"` runs your own setup command instead. If the command fails, you get the part that says why, not the whole log, and an exit code your scripts can use.

What does it save you? `npx -y roomier compare "npm test"` does the same work once on our computer and once on yours, and measures both: how long you wait, and how much processor time and memory it takes from your computer. It tells you when we're slower, too. [What it measures](https://roomier.dev/docs/what-it-saves).

## See a page

```sh
npx -y roomier look http://localhost:3000 --on phone,desktop
```

You get screenshots, errors and layout problems, in WebKit, Chromium or Firefox.

## Prove that a bug is fixed

The same steps must fail on the old version and pass on the new one, as often as it takes to rule out luck.

```sh
# 1. Before the fix: save the bug as steps and checks. It answers with a number.
npx -y roomier case '{ "title": "The menu hides the Pay button on a phone", "url": "http://localhost:3000/cart", "on": "phone",
  "steps": [{ "do": "click", "on": { "role": "button", "name": "Menu" } }, { "do": "click", "on": { "role": "link", "name": "Tea" } }],
  "checks": [{ "check": "seen", "on": { "role": "button", "name": "Pay now" } }] }'
Saved as bug 1: The menu hides the Pay button on a phone

# 2. It has to fail.
npx -y roomier reproduce 1
Bug 1 reproduced on WebKit, 390 × 844. It failed 3 times out of 3.
Check 1 (The “Pay now” button is visible and can be clicked): The menu is covering it.

# 3. Change the code. Then the same steps on the new version.
npx -y roomier prove 1 http://localhost:3000
Verdict: fixed. The old version failed 3 of 3 times, the new one passed 3 of 3.
```

The old version's result is saved from step 2, so it doesn't have to be online anymore.

## Without an account

Your first command starts a free trial. To keep it, a person opens one link and enters an email address. The trial asks nothing about you or your computer.

## For your agent

```sh
npx -y roomier setup                         # finds your agents, shows what it will write, asks first
claude mcp add roomier -- npx -y roomier mcp   # or by hand
```

Any other agent that takes MCP servers:

```json
{
  "mcpServers": {
    "roomier": {
      "command": "npx",
      "args": [
        "-y",
        "roomier",
        "mcp"
      ]
    }
  }
}
```

Works with Claude Code, Codex and Grok Build (formerly Cursor).

As a plugin for Claude Code: `/plugin marketplace add Meridian-15/roomier`, then `/plugin install roomier@roomier`.

## In a pull request

Save this as `.github/workflows/proof.yml`. It proves the bug your pull request mentions ("Fixes bug 12"), checks that no old bug is back, and posts one comment. [How it works](https://roomier.dev/pull-request).

```yaml
name: Proof
on: deployment_status

permissions:
  contents: read
  pull-requests: write

jobs:
  proof:
    if: >-
      github.event.deployment_status.state == 'success' &&
      !startsWith(github.event.deployment.environment, 'Production')
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: Meridian-15/roomier/action@v1
        with:
          key: ${{ secrets.ROOMIER_KEY }}
```

## Show it a bug

`npx roomier show http://localhost:3000` opens a browser. Do what goes wrong once, press "Here", and it becomes a bug with steps and checks. The bug doesn't have to show up while you click: the runs find out how often it does.

## How it spots a bug

A bug is steps plus checks. A check is something that has to be true: it's visible and can be clicked (`seen`), it's gone (`gone`), it has this text (`text`), there are this many (`count`), nothing is cut off (`fits`), two things don't overlap (`apart`), it's fully inside (`inside`), the URL is this (`address`), nothing jumps (`steady`), it moves without stuttering (`smooth`), the page throws no error (`quiet`), every file loads (`loads`), or your own JavaScript (`true`). [All of them](https://roomier.dev/docs/steps-and-checks). If the old version doesn't fail, nothing is proven, and it tells you so.

## How many runs

| Old version failed | Good runs the new version needs in a row |
| --- | --- |
| 3 of 3 | 3 |
| 4 of 5 | 4 |
| 5 of 10 | 7 |
| 5 of 20 | 15 |
| 5 of 50 | 40 |

That's Fisher's exact test, which allows for the old rate being an estimate too. 50 runs per version is the limit, so a bug that shows up less than about one time in ten can't be proven here. `npx -y roomier runs 5/20` does the math for your own numbers, no account needed.

## Where it runs

`--on phone` is WebKit at 390 x 844 with touch, `--on desktop` is Chromium. There's Firefox too. All three run in our cloud. For real Safari, connect your own Mac: `npx roomier connect`. WebKit is the engine Safari is built on, but it isn't Safari.

**localhost.** The cloud browser reaches your page through your own computer. Only that address is open, only to that job, and only while the command runs.

**What it sends.** The bug you describe, the URLs you name, the name of your agent ("Claude Code"), and, for a page on localhost, whatever that page sends the browser. Not your name, and nothing that identifies your computer. It only sends code when you run a command: `run` and `compare "npm test"` send every file Git doesn't ignore in the folder you run them from, never `.env` files or keys, and tell you before they do. They send nothing from your home folder or a folder that isn't in Git. `--no-folder` sends no files at all. What it writes: `~/.roomier` with your key, and nothing else unless you run `setup`, `connect` or `ssh`. `out` removes all of it.

**What we keep.** Videos and screenshots are deleted after a few weeks. What a trial made is deleted with the trial if nobody keeps it. [How long exactly](https://roomier.dev/privacy). No link to them is public until you turn that on. Delete them anytime.

**Not for:** native apps. If a test in your own build already covers your fix, you don't need a proof from us.

## Commands

| | |
| --- | --- |
| `run <command>` | Run a shell command on one of our Linux computers, with this folder |
| `compare <command, url or bug>` | The same work on your computer and ours, measured |
| `look <url>` | Open pages and get pictures, errors and layout problems |
| `case`, `cases` | Save, show, change and list bugs |
| `reproduce <bug>` | Run a bug on the broken version |
| `prove <bug> <url>` | Run it on the new version and get the verdict |
| `release <url>` | Run every bug you kept against a new version |
| `mac` | Rent a whole Mac: which ones, what they cost, how to order |
| `ssh <name>` | Open a shell on a Mac you rent from us |
| `check <url>` | Is your live app ready for strangers? |
| `runs 5/20` | How many good runs prove a fix |
| `show <url>` | Show a bug once in your own browser |
| `setup`, `mcp` | The tools for agents |
| `connect` | Make this computer one of your own machines |
| `in`, `status`, `out` | Use your account, see what's left, remove everything again |

`--json` works everywhere. Exit code of `run`: 0 passed, 1 failed, 3 couldn't run. Of `prove`: 0 fixed, 1 still broken, 2 not reproduced or not sure, 3 couldn't run.

## Price

Prices: https://roomier.dev/pricing

You get some free runs and proofs every month, and when they're used up it stops. Never a bill that grows. One proof is one verdict, "fixed" or "still broken", on one device, with all its runs. "Not sure", "not reproduced", showing a bug and everything on your own machines use none.

A run is one command on one of our computers, like your tests or a build, whether it passes or fails.

[Docs](https://roomier.dev/docs), [terms](https://roomier.dev/terms), [privacy](https://roomier.dev/privacy)

## License

© Meridian 15 Ltd., Calgary, Canada. hello@roomier.dev

You may install and run this program to use Roomier, on as many computers as you like. Roomier is not made, sponsored or endorsed by Anthropic, OpenAI, SpaceX, Apple, Google, Microsoft or Mozilla. Their names belong to them and only say what it works with. Safari, WebKit, Mac and iPhone are trademarks of Apple Inc.
