import type { ImageGeneratorInput } from "../edges/dispatchImages.js";
import { CloudinaryStorageProvider } from "../images/cloudinaryStorageProvider.js";
import { OpenAIImageProvider } from "../images/openAIImageProvider.js";
import type { BlogStateType } from "../state.js";

const generator = new OpenAIImageProvider();
const storage = new CloudinaryStorageProvider();

export async function imageGenerator(
  input: ImageGeneratorInput,
): Promise<Partial<BlogStateType>> {
  try {
    const generated = await generator.generate(input.request);
    const stored = await storage.store(generated.buffer, input.request.id);

    return {
      generatedImages: [
        {
          id: input.request.id,
          url: stored.url,
          publicId: stored.publicId,
          altText: input.request.altText,
          caption: input.request.caption,
          placement: input.request.placement,
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (process.env.IMAGE_FAILURE_MODE === "fail") {
      throw new Error(`Image generation failed for ${input.request.id}: ${message}`, {
        cause: error,
      });
    }
    return { imageErrors: [`${input.request.id}: ${message}`] };
  }
}
