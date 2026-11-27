
export async function localModelJson<T>(
  system: string,
  prompt: string
): Promise<T | null> {
  const base = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
  const model = process.env.OLLAMA_MODEL || "llama3.2:3b";

  try {
    console.log(`[AI] Requesting proposal from ${model}...`);

    const response = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        stream: false,
        format: "json",
        messages: [
          {
            role: "system",
            content: system
          },
          {
            role: "user",
            content: prompt
          }
        ],
        options: {
          temperature: 0.1
        }
      }),
      signal: AbortSignal.timeout(180_000)
    });

    if (!response.ok) {
      console.error(
        `[AI] Ollama returned HTTP ${response.status}: ${response.statusText}`
      );
      return null;
    }

    const body = await response.json() as {
      message?: {
        content?: string;
      };
    };

    if (!body.message?.content) {
      console.error("[AI] Ollama returned an empty response.");
      return null;
    }

    const result = JSON.parse(body.message.content) as T;

    console.log("[AI] Ollama response received and parsed.");

    return result;
  } catch (error) {
    console.error(
      "[AI] Ollama request failed:",
      error instanceof Error ? error.message : error
    );

    return null;
  }
}
