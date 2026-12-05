// Single server for Render: serves the built React app and the /api/review endpoint.
import express from "express";
import path from "path";
import handler from "./api/review";

const app = express();
app.use(express.json({ limit: "20kb" }));

app.get("/health", (_req, res) => res.send("ok")); // for uptime pings
app.post("/api/review", handler);

const dist = path.join(process.cwd(), "dist");
app.use(express.static(dist));
app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`BriefReady listening on ${port}`));
