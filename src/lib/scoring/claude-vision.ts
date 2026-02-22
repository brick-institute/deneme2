import Anthropic from "@anthropic-ai/sdk";

interface ClaudeVisionResponse {
  content: string;
  inputTokens: number;
  outputTokens: number;
}

export async function scoreWithClaude(
  imageBase64: string,
  mimeType: string,
  prompt: string,
  model?: string
): Promise<ClaudeVisionResponse> {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const response = await client.messages.create({
    model: model || process.env.AI_MODEL || "claude-sonnet-4-20250514",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mimeType as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
              data: imageBase64,
            },
          },
          {
            type: "text",
            text: prompt,
          },
        ],
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  const content = textBlock && "text" in textBlock ? textBlock.text : "";

  return {
    content,
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  };
}
