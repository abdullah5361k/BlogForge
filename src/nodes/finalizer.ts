import type {
  BlogStateType,
  GeneratedImage,
  ImagePlacement,
} from "../state.js";

function markdownFor(image: GeneratedImage): string {
  const alt = image.altText.replace(/[\[\]]/g, "");
  const caption = image.caption ? `\n\n*${image.caption}*` : "";
  return `![${alt}](${image.url})${caption}`;
}

function insertAtPlacement(
  draft: string,
  imageMarkdown: string,
  placement: ImagePlacement,
): string | undefined {
  if (placement.type === "after_title") {
    const titleEnd = draft.indexOf("\n");
    if (titleEnd >= 0) {
      return `${draft.slice(0, titleEnd)}\n\n${imageMarkdown}${draft.slice(titleEnd)}`;
    }
  }

  if (placement.type === "before_heading") {
    const marker = `## ${placement.anchor}`;
    const index = draft.indexOf(marker);
    if (index >= 0) {
      return `${draft.slice(0, index)}${imageMarkdown}\n\n${draft.slice(index)}`;
    }
  }

  if (placement.type === "after_paragraph") {
    const anchorIndex = draft.indexOf(placement.anchor);
    if (anchorIndex >= 0) {
      const paragraphEnd = draft.indexOf("\n\n", anchorIndex + placement.anchor.length);
      const index = paragraphEnd >= 0 ? paragraphEnd : draft.length;
      return `${draft.slice(0, index)}\n\n${imageMarkdown}${draft.slice(index)}`;
    }
  }

  return undefined;
}

export function finalizer(state: BlogStateType): Partial<BlogStateType> {
  let finalPost = state.draftPost;
  const plannedOrder = new Map(
    (state.imagePlan?.images ?? []).map((image, index) => [image.id, index]),
  );
  const images = [...state.generatedImages].sort(
    (a, b) => (plannedOrder.get(b.id) ?? 0) - (plannedOrder.get(a.id) ?? 0),
  );

  for (const image of images) {
    const imageMarkdown = markdownFor(image);
    finalPost =
      insertAtPlacement(finalPost, imageMarkdown, image.placement) ??
      insertAtPlacement(finalPost, imageMarkdown, { type: "after_title" }) ??
      finalPost;
  }

  return { finalPost };
}
