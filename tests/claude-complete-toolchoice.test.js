"use strict";
// claudeComplete single-turn mode: forced tool_choice fallback. Anthropic is replaced by a stub (no network).
const test = require("node:test");
const assert = require("node:assert");
process.env.ANTHROPIC_API_KEY = "test-key";
process.env.GCLOUD_PROJECT = "demo-cc";
const fns = require("../functions/index.js");

function run(body) {
  return new Promise((resolve) => {
    const req = { method: "POST", body, headers: { origin: "https://huahin.properties" }, get() { return ""; }, header() { return ""; }, on() { return this; }, rawBody: Buffer.from(JSON.stringify(body)) };
    const res = {
      statusCode: 200, headers: {},
      on() { return this; }, once() { return this; }, emit() { return true; }, removeListener() { return this; }, writeHead() { return this; }, write() { return true; },
      set() { return this; }, setHeader() { return this; }, getHeader() { return undefined; },
      status(c) { this.statusCode = c; return this; },
      send(x) { resolve({ status: this.statusCode, body: x }); return this; },
      json(x) { resolve({ status: this.statusCode, body: x }); return this; },
      end(x) { resolve({ status: this.statusCode, body: x }); return this; },
    };
    fns.claudeComplete(req, res);
  });
}
const TOOL = { name: "draft_listing", description: "d", input_schema: { type: "object", properties: {} } };

test("falls back to tool_choice:auto when the model rejects a forced tool_choice", async () => {
  const calls = [];
  global.fetch = async (_url, opts) => {
    const b = JSON.parse(opts.body);
    calls.push(b);
    if (b.tool_choice && b.tool_choice.type === "tool") {
      return { ok: false, status: 400, json: async () => ({ error: { message: 'tool_choice: type "tool" and "any" are not supported for this model.' } }) };
    }
    return { ok: true, status: 200, json: async () => ({ content: [{ type: "tool_use", name: "draft_listing", input: { title: "OK" } }] }) };
  };
  const r = await run({ content: [{ type: "text", text: "hi" }], tool: TOOL });
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(r.body, { result: { title: "OK" } });
  assert.strictEqual(calls.length, 2);
  assert.strictEqual(calls[0].tool_choice.type, "tool");
  assert.strictEqual(calls[1].tool_choice.type, "auto");
  assert.match(calls[1].system, /draft_listing/);
});

test("does not retry for unrelated API errors", async () => {
  let n = 0;
  global.fetch = async () => { n++; return { ok: false, status: 429, json: async () => ({ error: { message: "rate limited" } }) }; };
  const r = await run({ content: [{ type: "text", text: "hi" }], tool: TOOL });
  assert.strictEqual(r.status, 429);
  assert.strictEqual(n, 1);
});

test("model that accepts forced tool_choice is called once", async () => {
  let n = 0;
  global.fetch = async () => { n++; return { ok: true, status: 200, json: async () => ({ content: [{ type: "tool_use", name: "draft_listing", input: { a: 1 } }] }) }; };
  const r = await run({ content: [{ type: "text", text: "hi" }], tool: TOOL });
  assert.deepStrictEqual(r.body, { result: { a: 1 } });
  assert.strictEqual(n, 1);
});

test("still reports 502 if the model returns no tool_use", async () => {
  global.fetch = async () => ({ ok: true, status: 200, json: async () => ({ content: [{ type: "text", text: "plain" }] }) });
  const r = await run({ content: [{ type: "text", text: "hi" }], tool: TOOL });
  assert.strictEqual(r.status, 502);
});
