import {test} from "node:test";
import assert from "node:assert";
import {signToken, verifyToken} from "./jwt.js";

const token = signToken({login: "admin", exp: 1900}, "secret");

test("valid token", () =>{
  assert.strictEqual(verifyToken(token, "secret", 1500).login, "admin");
});
test("wrong secret", () =>{
  assert.strictEqual(verifyToken(token, "other", 1500), null);
});
test("expired token", () =>{
  assert.strictEqual(verifyToken(token, "secret", 2000), null);
});