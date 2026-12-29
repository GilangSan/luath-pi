#!/usr/bin/env node
import { connect } from "./login.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const dir = join(homedir(), ".luath", "agent");
const args = process.argv.slice(2);
mkdirSync(dir, { recursive: true, mode: 0o700 });
function init(file, config) {
  try {
    writeFileSync(join(dir, file), JSON.stringify(config, null, 2) + "\n", {
      flag: "wx",
      mode: 0o600,
    });
  } catch (e) {
    if (e.code !== "EEXIST") throw e;
  }
}
const id = "deepseek-v4.1-flash";
init("models.json", {
  providers: {
    luath: {
      baseUrl: "https://router-api.luath.web.id/v1",
      api: "openai-completions",
      apiKey: "$LUATH_KEY",
      models: [
        {
          id,
          name: "DeepSeek V4.1 Flash",
          input: ["text"],
          reasoning: false,
          contextWindow: 65536,
          maxTokens: 32768,
          compat: {
            supportsStore: false,
            supportsUsageInStreaming: true,
            maxTokensField: "max_tokens",
          },
        },
      ],
    },
  },
});
init("settings.json", {
  defaultProvider: "luath",
  defaultModel: id,
  retry: { enabled: false, provider: { maxRetries: 0 } },
});
const action = ["login", "logout"].includes(args[0]) ? args[0] : null;
if (!["--help", "-h", "--version", "-v"].includes(args[0])) {
  try {
    await connect(dir, action);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
  if (action) process.exit(0);
}
const cli = fileURLToPath(
  new URL(
    "./bundle/cli.js",
    import.meta.resolve("@earendil-works/pi-coding-agent"),
  ),
);
const result = spawnSync(process.execPath, [cli, ...args], {
  stdio: "inherit",
  env: { ...process.env, PI_CODING_AGENT_DIR: dir },
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
