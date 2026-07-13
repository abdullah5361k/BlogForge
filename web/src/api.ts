export interface BlogRequest {
  topic: string;
  audience: string;
  tone: string;
  imageOptions: {
    enabled: boolean;
    maximum: number;
  };
}

export interface BlogSource {
  title: string;
  url: string;
}

export interface GeneratedImage {
  id: string;
  url: string;
  altText: string;
}

export interface BlogResult {
  markdown: string;
  researchRequired: boolean;
  researchReason: string;
  sources: BlogSource[];
  images: GeneratedImage[];
  imageErrors: string[];
}

export async function generateBlog(input: BlogRequest): Promise<BlogResult> {
  const response = await fetch("/api/blogs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const body = (await response.json()) as BlogResult & {
    error?: string;
    message?: string;
  };
  if (!response.ok) {
    throw new Error(body.message || body.error || "Blog generation failed");
  }
  return body;
}
