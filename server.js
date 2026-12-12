import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import path from "node:path";

const app = Fastify();
app.register(fastifyStatic, {root: path.resolve("public")});

app.listen({port: 3000});
console.log("Server :: http://localhost:3000");