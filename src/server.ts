import "dotenv/config";
import express from "express";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import { graph } from "./graph.js";

const blogRequestSchema = z.object({
  topic: z.string().trim().min(3).max(500),
  audience: z.string().trim().max(300).default(""),
  tone: z.string().trim().max(200).default(""),
  imageOptions: z
    .object({
      enabled: z.boolean().default(true),
      maximum: z.number().int().min(0).max(3).default(3),
    })
    .default({ enabled: true, maximum: 3 }),
});

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.post("/api/blogs", async (request, response) => {
  const parsed = blogRequestSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: "Invalid blog request",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const result = await graph.invoke(parsed.data);
    response.json({
      markdown: result.finalPost,
      researchRequired: result.researchRequired,
      researchReason: result.researchReason,
      sources: result.research?.sources ?? [],
      images: result.generatedImages,
      imageErrors: result.imageErrors,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Blog generation failed", error);
    response.status(500).json({ error: "Blog generation failed", message });
  }
});

const webDist = resolve(process.cwd(), "web/dist");
if (existsSync(webDist)) {
  app.use(express.static(webDist));
  app.use((request, response, next) => {
    if (request.method !== "GET" || request.path.startsWith("/api/")) {
      next();
      return;
    }
    response.sendFile(resolve(webDist, "index.html"));
  });
}

const port = Number.parseInt(process.env.PORT || "3001", 10);
app.listen(port, () => {
  console.log(`BlogForge API listening on http://localhost:${port}`);
});
