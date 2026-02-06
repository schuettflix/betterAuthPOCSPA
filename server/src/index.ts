import "dotenv/config";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./lib/auth.js";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { jobs } from "./routes/jobs.js";

const app = new Hono();

// Parse trusted origins from env (comma-separated) or use default
const trustedOrigins = process.env.TRUSTED_ORIGINS?.split(",") || [
  "http://localhost:5173",
];

// Enable CORS for the frontend
app.use(
  "/*",
  cors({
    origin: trustedOrigins,
    credentials: true,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Set-Cookie"],
  })
);

// Health check endpoint
app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

// Better Auth routes - handle all /api/auth/* requests
app.on(["GET", "POST"], "/api/auth/*", (c) => {
  return auth.handler(c.req.raw);
});

// Jobs API routes
app.route("/api/jobs", jobs);

// Serve static files from public directory
app.use("/*", serveStatic({ root: "./public" }));

// SPA fallback - serve index.html for non-API routes
app.get("*", (c) => {
  const indexPath = join(process.cwd(), "public", "index.html");
  if (existsSync(indexPath)) {
    const html = readFileSync(indexPath, "utf-8");
    return c.html(html);
  }
  return c.json({ message: "Better Auth Server", status: "running" });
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
