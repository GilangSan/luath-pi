# Development

[README](../README.md) · [User guide](guide.md)

## Source map

- `cli.mjs` initializes the isolated profile, handles login commands, and launches the pinned Pi CLI with the caller's working directory.
- `login.mjs` opens the approval page, polls the Router device endpoint, and saves or revokes the resulting key.
- `test.mjs` launches the real Pi binary in a temporary home directory and simulates both device authorization and model responses.

## Browser authorization

```mermaid
sequenceDiagram
    participant C as Luath CLI
    participant R as Luath Router
    participant B as Browser
    C->>R: POST /v1/device/start
    R-->>C: Short code and device secret
    C->>B: Open sign-in page without secrets
    B->>R: Sign in with Google and approve the short code
    loop Until approved or expired
        C->>R: POST /v1/device/token with device secret
        R-->>C: Pending or single-use exchange result
    end
    C->>C: Store key in the Luath profile
    C->>R: POST /v1/device/revoke on logout
```

Only the short code is shown to the user. The CLI polls every three seconds. It writes credentials through a temporary file and rename. If saving fails, it attempts to revoke the issued key. Keep the device secret and the full response body out of logs.

## Test locally

```sh
npm ci --ignore-scripts
npm test
```

Installation downloads dependencies unless already cached. The test needs a free loopback port and no paid credentials. It checks missing-login guidance, provider discovery, simulated approval, a streamed tool request, reading a temporary file, forwarding the tool result, the final response, and logout. The temporary profile is removed after the test.

This test does not exercise Google OAuth, production inference, or the operating system's browser opener. For a manual smoke test, use an authorized test account, check the account shown in the browser, and verify logout in the Router key list. A real model prompt spends RT.

## Updating Pi

Review the pinned dependency in `package.json` and regenerate the lockfile together with any dependency update. Check the package's CLI bundle location, credential schema, and OpenAI compatibility options. Run the test from a fresh clone. Verify that an existing profile is preserved. Keep npm publication disabled until a separate release decision.
