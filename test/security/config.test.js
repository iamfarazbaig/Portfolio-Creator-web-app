const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const root = path.join(__dirname, "../..");
function load(file, env, mocks = {}) {
  const module = { exports: {} };
  const ctx = {
    module, exports: module.exports, Buffer, AbortSignal, fetch: mocks.fetch,
    process: { env, exit: code => { throw new Error("exit:" + code); } },
    console: { log() {}, error() {} },
    require: name => {
      if (!(name in mocks)) throw new Error("Unexpected module: " + name);
      return mocks[name];
    }
  };
  vm.runInNewContext(fs.readFileSync(path.join(root, file), "utf8"), ctx, { filename: file });
  return module.exports;
}
test("JWT secret is required, with no insecure default", () => {
  for (const env of [{}, { JWT_SECRET: "short" }]) {
    assert.throws(() => load("config/keys.js", env).secretOrKey, /JWT_SECRET/);
  }
  const key = "a".repeat(32);
  assert.equal(load("config/keys.js", { JWT_SECRET: key }).secretOrKey, key);
});
test("MongoDB configuration cannot fall back to a committed production credential", async () => {
  const calls = [];
  const mocks = {
    mongoose: { connect: async (...args) => { calls.push(args); } },
    "../config/test": { db: "mongodb://localhost/test" }
  };
  await assert.rejects(load("config/db.js", {}, mocks).connectMongo(), /MONGODB_URI/);
  assert.equal(calls.length, 0);
  await load("config/db.js", { MONGODB_URI: "mongodb://localhost/example" }, mocks).connectMongo();
  assert.equal(calls[0][0], "mongodb://localhost/example");
});
test("GitHub lookup does not put credentials in the URL or follow redirects", async () => {
  let options, url, calls = 0, code, body;
  const mocks = {
    "../models/Profile": {}, "../models/User": {}, "../models/Post": {},
    "express-validator": {},
    fetch: async (target, opts) => {
      url = target; options = opts; calls++;
      return { ok: true, status: 200, json: async () => [] };
    }
  };
  const res = { status(n) { code = n; return this; }, json(v) { body = v; } };
  const p = load("controllers/profile.js", { GITHUB_API_TOKEN: "dummy-token" }, mocks);
  await p.getGithub({ params: { username: "../bad?x=1" } }, res);
  assert.equal(code, 400);
  assert.equal(calls, 0);
  await p.getGithub({ params: { username: "example-user" } }, res);
  assert.equal(calls, 1);
  assert.equal(options.headers.authorization, "Bearer dummy-token");
  assert.equal(options.redirect, "error");
  assert(!url.includes("dummy-token"));
  assert(Array.isArray(body));
});
test("static config contains no former secret fields", () => {
  for (const file of ["default.json", "production.json", "test.json"]) {
    const data = JSON.parse(fs.readFileSync(path.join(root, "config", file), "utf8"));
    for (const name of ["jwtPrivateKey", "secretOrKey", "MONGO_ATLAS_PW", "githubSecretId"]) {
      assert(!Object.prototype.hasOwnProperty.call(data, name));
    }
  }
});
