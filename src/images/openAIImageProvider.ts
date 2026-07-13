import type { ImagePlanItem } from "../state.js";
import type {
  GeneratedImageData,
  ImageGenerationProvider,
} from "./generationProvider.js";

interface ImageApiResponse {
  data?: Array<{ b64_json?: string; url?: string }>;
  error?: { message?: string };
}

function imageSize(aspectRatio: ImagePlanItem["aspectRatio"]): string {
  return aspectRatio === "1:1" ? "1024x1024" : "1536x1024";
}

export class OpenAIImageProvider implements ImageGenerationProvider {
  async generate(request: ImagePlanItem): Promise<GeneratedImageData> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");

    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.IMAGE_GENERATION_MODEL || "gpt-image-2",
        prompt: request.prompt,
        n: 1,
        size: imageSize(request.aspectRatio),
        quality: process.env.IMAGE_GENERATION_QUALITY || "medium",
      }),
      signal: AbortSignal.timeout(120_000),
    });

    const body = (await response.json()) as ImageApiResponse;
    if (!response.ok) {
      throw new Error(body.error?.message || `Image API failed with ${response.status}`);
    }

    const image = body.data?.[0];
    if (image?.b64_json) {
      return {
        buffer: Buffer.from(image.b64_json, "base64"),
        mimeType: "image/png",
      };
    }

    if (image?.url) {
      const imageResponse = await fetch(image.url, {
        signal: AbortSignal.timeout(60_000),
      });
      if (!imageResponse.ok) throw new Error("Could not download generated image");
      return {
        buffer: Buffer.from(await imageResponse.arrayBuffer()),
        mimeType: imageResponse.headers.get("content-type") || "image/png",
      };
    }

    throw new Error("Image API returned no image data");
  }
}
