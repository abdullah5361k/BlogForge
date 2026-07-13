import { Annotation } from "@langchain/langgraph";

export interface PlanItem {
  title: string;
  description: string;
}

export interface SectionResult {
  title: string;
  content: string;
  order: number;
}

export interface ResearchSource {
  title: string;
  url: string;
}

export interface ResearchResult {
  summary: string;
  sources: ResearchSource[];
  researchedAt: string;
}

export type ImagePlacement =
  | { type: "after_title" }
  | { type: "before_heading"; anchor: string }
  | { type: "after_paragraph"; anchor: string };

export interface ImagePlanItem {
  id: string;
  purpose: "hero" | "concept" | "illustration" | "diagram";
  prompt: string;
  altText: string;
  caption?: string;
  placement: ImagePlacement;
  aspectRatio: "16:9" | "3:2" | "4:3" | "1:1";
}

export interface ImagePlan {
  required: boolean;
  reason: string;
  images: ImagePlanItem[];
}

export interface GeneratedImage {
  id: string;
  url: string;
  publicId: string;
  altText: string;
  caption?: string;
  placement: ImagePlacement;
}

export interface ImageOptions {
  enabled: boolean;
  maximum: number;
}

export const BlogState = Annotation.Root({
  // --- Input, set once at Start ---
  topic: Annotation<string>,
  audience: Annotation<string>,
  tone: Annotation<string>,
  imageOptions: Annotation<ImageOptions | undefined>,

  // --- Written by the research gate and, conditionally, the researcher ---
  researchRequired: Annotation<boolean>,
  researchReason: Annotation<string>,
  researchQueries: Annotation<string[]>,
  research: Annotation<ResearchResult | undefined>,
  researchError: Annotation<string | undefined>,

  // --- Written once by Orchestrator ---
  plan: Annotation<PlanItem[]>,

  sections: Annotation<SectionResult[]>({
    reducer: (existing, update) => existing.concat(update),
    default: () => [],
  }),

  // --- Image planning and generation, after the text reducer ---
  draftPost: Annotation<string>,
  imagePlan: Annotation<ImagePlan | undefined>,
  generatedImages: Annotation<GeneratedImage[]>({
    reducer: (existing, update) => existing.concat(update),
    default: () => [],
  }),
  imageErrors: Annotation<string[]>({
    reducer: (existing, update) => existing.concat(update),
    default: () => [],
  }),

  // --- Written once by Finalizer ---
  finalPost: Annotation<string>,
});

export type BlogStateType = typeof BlogState.State;
