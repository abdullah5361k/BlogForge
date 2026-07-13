import type { ImagePlanItem } from "../state.js";

export interface GeneratedImageData {
  buffer: Buffer;
  mimeType: string;
}

export interface ImageGenerationProvider {
  generate(request: ImagePlanItem): Promise<GeneratedImageData>;
}
