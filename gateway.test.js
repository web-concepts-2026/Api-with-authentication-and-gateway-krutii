import {test} from "node:test";
import assert from "node:assert";
import app from "./app.js";
import {signToken} from "./jwt.js";

process.env.JWT_SECRET = "secret";
const token = signToken({login: "admin", exp: Date.now() / 1000 + 900}, "secret");
const headers = {authorization: "Bearer " + token};

test("gateway returns data", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({data: []}));
  const res = await app.inject({url: "/api/products", headers: headers});
  assert.strictEqual(res.statusCode, 200);
});

test("gateway returns 502 when api is down", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {throw new Error();});
  const res = await app.inject({url: "/api/products", headers: headers});
  assert.strictEqual(res.statusCode, 502);
});