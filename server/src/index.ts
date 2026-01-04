import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./lib/auth";

const app = new Hono();

// Enable CORS for the frontend
app.use(
  "/*",
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Set-Cookie"],
  })
);

// Health check endpoint
app.get("/", (c) => {
  return c.json({
    message: "Better Auth POC Server",
    status: "running",
  });
});

// Better Auth routes - handle all /api/auth/* requests
app.on(["GET", "POST"], "/api/auth/*", (c) => {
  return auth.handler(c.req.raw);
});

// Start server
const port = Number(process.env.PORT) || 3000;
console.log(`
╔════════════════════════════════════════════════╗
║       Better Auth POC Server                   ║
╠════════════════════════════════════════════════╣
║  Server:  http://localhost:${port}                ║
║  Auth:    http://localhost:${port}/api/auth       ║
╚════════════════════════════════════════════════╝
`);

serve({
  fetch: app.fetch,
  port,
});
