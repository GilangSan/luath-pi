# Luath Pi

Run [Pi](https://github.com/badlogic/pi-mono) in your terminal with [Luath Router](https://router.luath.web.id) as the default provider. Sign in through your browser, open a project, and ask Pi to explain a file or work on a change.

Luath Pi is a launcher around the upstream Pi coding agent. It adds device login, a separate profile, and Router defaults. Pi provides the terminal interface, tools, and session management.

**Preview · Install from GitHub.** This project has not been published to npm. The commands below install dependencies from the lockfile.

## Quick start

You need Git, Node.js 22.19.0 or later, and npm. Check your version with `node --version`.

```sh
git clone https://github.com/GilangSan/luath-pi.git
cd luath-pi
npm ci --ignore-scripts
npm test
npm link --ignore-scripts
luath login
```

The test runs against a local simulator. Its sample code is fictional. Use only the code printed by **your own** `luath login` command.

1. If your browser does not open, visit [Connect Luath Pi](https://router.luath.web.id/sign-in?pi=1).
2. Sign in with Google and check the account shown on the page.
3. Enter the terminal code within five minutes and select **Approve access**.
4. Wait for **Connected to Luath Router** in the terminal.

New eligible accounts receive 1 million Router Tokens (RT) at signup. Model requests spend RT, including follow-up requests after a tool runs. Check your [usage](https://router.luath.web.id/usage) and [balance](https://router.luath.web.id/billing) before long sessions.

### Try a file review

From a trusted project containing a README, run this command. It sends the prompt and any file content read by the agent to the model.

```sh
luath --no-session --tools read -p "Read README.md and summarize the setup instructions."
```

Run `luath` for an interactive session. By default Pi can read and write files and execute shell commands. Review changes with `git diff` before committing. Tool selection alone does not isolate a project from the rest of your machine.

## Commands

| Command | What it does |
| --- | --- |
| `luath login` | Connect a Router account through a browser. |
| `luath` | Start Pi in the current directory. First interactive use can start login automatically. |
| `luath --tools read` | Start a session with only the built-in read tool selected. |
| `luath -p "Explain this project"` | Print a response and exit. |
| `luath --continue` | Continue the most recent session in this directory. |
| `luath --resume` | Choose a saved session. |
| `luath --list-models luath` | List matching models after authentication. |
| `luath logout` | Revoke the browser-issued Pi key and remove it from the profile. |
| `luath --help` | Show the upstream Pi options. |
| `luath --version` | Print the upstream Pi version. |

The launcher handles login and logout as the first argument. Other arguments pass through to Pi. For more examples, see the [upstream CLI reference](https://github.com/badlogic/pi-mono/blob/d5c6ac060b2949b62a0ff274da7e27fb10ed0cbb/packages/coding-agent/docs/cli.md).

## Installation options

If you cannot use a global link, skip `npm link` and run `node cli.mjs login` from the clone. From another project, run `node /absolute/path/to/luath-pi/cli.mjs`. Keep the clone in place while linked.

To update, run the following commands in the clone.

```sh
git pull --ff-only
npm ci --ignore-scripts
npm test
```

To uninstall, run `luath logout` first, then `npm unlink --global luath-pi`. Your local sessions and settings remain under `~/.luath/agent`. Review them before removing that directory. Your ordinary Pi profile is separate.

## Guides

- [Authentication, configuration, usage limits, and troubleshooting](docs/guide.md)
- [Development, architecture, and offline tests](docs/development.md)
- [Router API documentation](https://router.luath.web.id/docs)
- [Terms](https://router.luath.web.id/terms) and [privacy](https://router.luath.web.id/privacy)

## Attribution

This repository contains the Luath launcher. It depends on the MIT-licensed [Pi coding agent](https://github.com/badlogic/pi-mono/tree/d5c6ac060b2949b62a0ff274da7e27fb10ed0cbb/packages/coding-agent) by Earendil and contributors. Upstream packages retain their own licenses. No separate redistribution license has been granted for the launcher.
