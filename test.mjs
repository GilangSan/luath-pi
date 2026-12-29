import { connect } from "./login.mjs";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const home = mkdtempSync(join(tmpdir(), "luath-pi-"));
const run = (key, ...args) =>
  new Promise((resolve) => {
    const p = spawn(
      process.execPath,
      [new URL("cli.mjs", import.meta.url).pathname, ...args],
      {
        stdio: ["ignore", "pipe", "pipe"],
        cwd: home,
        env: {
          HOME: home,
          PATH: process.env.PATH,
          LUATH_KEY: key,
          PI_SKIP_VERSION_CHECK: "1",
        },
        timeout: 20000,
      },
    );
    let text = "";
    for (const s of [p.stdout, p.stderr]) s.on("data", (b) => (text += b));
    p.on("close", (code) => resolve({ code, text }));
  });
let count = 0;
const server = createServer(async (req, res) => {
  let raw = "";
  for await (const b of req) raw += b;
  const q = JSON.parse(raw);
  assert.equal(req.url, "/v1/chat/completions");
  assert.equal(req.headers.authorization, "Bearer lr_pi_" + "b".repeat(64));
  assert.equal(q.model, "deepseek-v4.1-flash");
  assert.ok(q.stream && q.tools.some((t) => t.function.name === "read"));
  const first = ++count === 1;
  if (!first)
    assert.ok(
      q.messages.some(
        (m) =>
          m.role === "tool" &&
          m.tool_call_id === "abc" &&
          JSON.stringify(m.content).includes("sample-42"),
      ),
    );
  res.writeHead(200, { "Content-Type": "text/event-stream" });
  const emit = (choices, usage) =>
    res.write(
      "data: " +
        JSON.stringify({
          id: "chatcmpl-fixture",
          object: "chat.completion.chunk",
          model: q.model,
          created: 1,
          choices,
          usage,
        }) +
        "\n\n",
    );
  emit([{ index: 0, delta: { role: "assistant" }, finish_reason: null }]);
  emit([
    {
      index: 0,
      delta: first
        ? {
            tool_calls: [
              {
                index: 0,
                id: "abc",
                type: "function",
                function: {
                  name: "read",
                  arguments: JSON.stringify({ path: "sample.txt" }),
                },
              },
            ],
          }
        : { content: "LUATH_OK" },
      finish_reason: null,
    },
  ]);
  emit([{ index: 0, delta: {}, finish_reason: first ? "tool_calls" : "stop" }]);
  emit([], { prompt_tokens: 10, completion_tokens: 2, total_tokens: 12 });
  res.end("data: [DONE]\n\n");
});
try {
  assert.match((await run("")).text, /sign-in/);
  const list = await run("fixture", "--list-models", "luath");
  assert.match(list.text, /deepseek-v4.1-flash/);
  const path = join(home, ".luath/agent/models.json");
  const config = JSON.parse(readFileSync(path));
  assert.equal(
    config.providers.luath.baseUrl,
    "https://router-api.luath.web.id/v1",
  );
  assert.ok(!JSON.stringify(config).includes("fixture"));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  config.providers.luath.baseUrl =
    "http://127.0.0.1:" + server.address().port + "/v1";
  writeFileSync(path, JSON.stringify(config));
  writeFileSync(join(home, "sample.txt"), "sample-42");
  const previous = globalThis.fetch;
  const key = "lr_pi_" + "b".repeat(64);
  let revoked = false;
  globalThis.fetch = async (url, options) => {
    if (url.endsWith("/start"))
      return Response.json({ code: "ABCD123456", device: "a".repeat(64) });
    if (url.endsWith("/token")) return Response.json(key);
    assert.equal(options.headers.Authorization, "Bearer " + key);
    revoked = true;
    return Response.json(true);
  };
  const dir = join(home, ".luath/agent");
  await connect(
    dir,
    "login",
    () => {},
    async () => {},
  );
  const res = await run(
    "",
    "--no-session",
    "--tools",
    "read",
    "-p",
    "Read sample.txt",
  );
  assert.equal(res.code, 0, res.text);
  assert.match(res.text, /LUATH_OK/);
  assert.equal(count, 2);
  await connect(dir, "logout");
  assert.ok(revoked);
  assert.equal(
    JSON.parse(readFileSync(join(dir, "auth.json"))).luath,
    undefined,
  );
  globalThis.fetch = previous;
  console.log(
    "PASS onboarding, provider selection, read tool, second round, final SSE",
  );
} finally {
  server.close();
  rmSync(home, { recursive: true, force: true });
}
