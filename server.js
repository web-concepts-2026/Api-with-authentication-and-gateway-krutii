import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import path from "node:path";
import {signToken} from "./jwt.js";

const app = Fastify();
app.register(fastifyStatic, {root: path.resolve("public")});
app.post("/auth", async function (request, reply){
  const login = request.body.login;
  const password = request.body.password;

  if (login === process.env.AUTH_LOGIN && password === process.env.AUTH_PASSWORD){
    const now = Math.floor(Date.now() / 1000);
    const token = signToken({login: login, iat: now, exp: now + 15*60}, process.env.JWT_SECRET);
    return {token:token};
  }
  reply.code(401);
  return {error:"wrong login or password"};
});

app.listen({port: 3000});
console.log("Server :: http://localhost:3000");