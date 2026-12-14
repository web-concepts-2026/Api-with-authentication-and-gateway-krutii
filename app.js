import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import path from "node:path";
import {signToken,verifyToken} from "./jwt.js";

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

app.addHook("onRequest", async function (request, reply){
  if (request.url.startsWith("/api/")){
    const header = request.headers.authorization || "";
    const token = header.replace("Bearer ", "");
    const now = Math.floor(Date.now() / 1000);

    if (!header.startsWith("Bearer ") || !verifyToken(token, process.env.JWT_SECRET, now)){
      return reply.code(401).send({error: "unauthorized"});
    }
  }
});

app.get("/api/products", async function(request, reply){
  try{
    const response = await fetch(process.env.API_BASE_URL + "/products?" + new URLSearchParams(request.query));
    if (!response.ok){
      throw new Error();
    }
    return await response.json();
  }
  catch{
    reply.code(502);
    return {error: "external api error"};
  }
});

// app.listen({port: 3000});
// console.log("Server :: http://localhost:3000");
export default app;