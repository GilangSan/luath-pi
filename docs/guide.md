# User guide

[Quick start](../README.md) · [Development](development.md)

## Sign in from a remote terminal

Run `luath login` over SSH and keep it running. Open [the approval page](https://router.luath.web.id/sign-in?pi=1) on a device you control. Enter the code displayed in the SSH session. No port forwarding is needed. The remote machine will hold the credential, so use this flow only on a trusted host.

Each browser approval creates a Router API key. It can use your account balance. Never approve a code sent by somebody else. Never paste a credential into a prompt, issue, screenshot, or source file.

### Switch accounts or revoke access

Run `luath logout`, then `luath login` and check the account shown in the browser. Terminal logout leaves your website session open. If the website shows the wrong account, sign out there first.

If you lose a machine, revoke its key from [API Keys](https://router.luath.web.id/api-keys). If you cannot identify the affected key, revoke potentially exposed keys and reconnect the affected clients. Deleting a local file alone leaves the remote key active.

### Automation

For a non-interactive job, configure `LUATH_KEY` as a masked secret in the job environment. Use a dedicated account profile with no browser login. A stored Luath credential takes precedence over the model configuration's environment reference. The logout command does not revoke an independently supplied environment key.

```sh
luath --no-session --tools read -p "Read README.md and list the documented test commands."
```

Avoid untrusted checkouts and unreviewed extensions. A child process or tool can access inherited environment variables. Keep secrets out of job logs and artifacts.

## Profile and defaults

The launcher creates missing configuration files under `~/.luath/agent`. It preserves existing settings, including any custom provider URL. Check that URL before signing in to a profile copied from another machine.

| File | Contents |
| --- | --- |
| `auth.json` | Browser-issued API key in plaintext. New credential files use mode 0600 on Unix. Protect the directory with OS permissions. |
| `models.json` | Provider endpoint, model metadata, and the literal environment reference `$LUATH_KEY`. |
| `settings.json` | Default provider and model, with automatic agent and provider retries disabled. |

The initial provider is `luath`, using `https://router-api.luath.web.id/v1` and OpenAI Chat Completions. The initial model is `deepseek-v4.1-flash`. The profile uses text input, streaming usage reports, a 65,536-token local context setting and a 32,768-token output ceiling. These settings do not guarantee that every prompt fits. Router also limits the serialized request to 512 KiB and 1,024 messages, including tool history.

To restore defaults, close Pi and move only the affected settings or model file to a secure backup location. Relaunch to generate the missing file. Keep credentials out of shared backups.

## Troubleshooting

| Symptom | Next step |
| --- | --- |
| Command not found | Check your npm global binary path or use the direct Node command in the README. |
| Browser did not open | Visit the approval page manually while the terminal is waiting. |
| Invalid code or HTTP 410 | Start a fresh login. Codes expire in five minutes, are single use, and do not survive a Router restart. |
| HTTP 409 | The account already has ten keys. Revoke an unused key before trying again. |
| HTTP 401 | Check whether the key was revoked. For browser credentials, run logout and sign in again. |
| HTTP 402 | Check available RT. Router reserves credit before processing and settles against reported usage. Reduce the request or output limit. |
| HTTP 413 | Start a shorter session, reduce file input, or summarize earlier tool results. |
| HTTP 429 | Pause before retrying. Free accounts have 15 requests per minute, accounts with a successful top-up have 60. Shared capacity limits also apply. |
| Timeout or interrupted stream | Check [Usage](https://router.luath.web.id/usage) and the working tree before repeating a task. A tool may already have run. |
| Login succeeded in the browser but the terminal failed | Check connectivity and the key list. Revoke any unused key created during the attempt before signing in again. |

For account support, contact [admin@luath.web.id](mailto:admin@luath.web.id). Include the command, OS, Node version, and sanitized error. Omit codes, keys, cookies, and private project content.
