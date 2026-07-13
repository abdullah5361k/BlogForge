import { z } from "zod";
import { model } from "../llm.js";
import type { BlogStateType, ImagePlan } from "../state.js";

const placementSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("after_title") }),
  z.object({ type: z.literal("before_heading"), anchor: z.string() }),
  z.object({ type: z.literal("after_paragraph"), anchor: z.string() }),
]);

const imagePlanSchema = z.object({
  required: z.boolean(),
  reason: z.string(),
  images: z
    .array(
      z.object({
        id: z.string(),
        purpose: z.enum(["hero", "concept", "illustration", "diagram"]),
        prompt: z.string(),
        altText: z.string(),
        caption: z.string().optional(),
        placement: placementSchema,
        aspectRatio: z.enum(["16:9", "3:2", "4:3", "1:1"]),
      }),
    )
    .max(3),
});

const planningModel = model.withStructuredOutput(imagePlanSchema, {
  name: "blog_image_plan",
});

export async function imagePlanner(
  state: BlogStateType,
): Promise<Partial<BlogStateType>> {
  const imagesEnabled =
    state.imageOptions?.enabled ?? process.env.IMAGES_ENABLED !== "false";
  if (!imagesEnabled) {
    return {
      imagePlan: {
        required: false,
        reason: "Image generation is disabled",
        images: [],
      },
    };
  }

  const configuredMaximum = state.imageOptions?.maximum ?? Number.parseInt(
      process.env.MAX_IMAGES_PER_POST || "3",
      10,
    );
  const maximum = Number.isFinite(configuredMaximum)
    ? Math.min(3, Math.max(0, configuredMaximum))
    : 3;

  const result = await planningModel.invoke([
    {
      role: "system",
      content:
        "You are the visual editor for a finished blog post. Decide whether generated " +
        "images would materially improve comprehension, illustrate an abstract concept, " +
        "or provide a useful visual break in a long article. Do not request generic " +
        "decoration, images that merely repeat the prose, or synthetic depictions that " +
        "could be mistaken for factual evidence. Return at most the requested maximum. " +
        "Prefer after_title and before_heading placements. Heading anchors must exactly " +
        "match a heading in the draft; paragraph anchors must be an exact short excerpt. " +
        "Write self-contained generation prompts with composition, style, palette, and " +
        "aspect ratio. Require no words, labels, logos, watermarks, or embedded text in " +
        "every prompt. Keep all images visually consistent.",
    },
    {
      role: "user",
      content: `Maximum images: ${maximum}\n\nComplete blog draft:\n\n${state.draftPost}`,
    },
  ]);

  const images = maximum === 0 ? [] : result.images.slice(0, maximum);
  const imagePlan: ImagePlan = {
    required: result.required && images.length > 0,
    reason: result.reason,
    images,
  };

  return { imagePlan };
}
