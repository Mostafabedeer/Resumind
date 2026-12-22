export function parseFeedback(content: string | any[]) {
  const responseText = Array.isArray(content)
    ? content
        .map((part) =>
          typeof part === "string"
            ? part
            : typeof part?.text === "string"
              ? part.text
              : "",
        )
        .join("\n")
    : content;
  const jsonText = responseText
    .replace(/<thought>[\s\S]*?<\/thought>/gi, "")
    .replace(/```(?:json)?\s*([\s\S]*?)```/gi, "$1")
    .trim();
  const jsonStart = jsonText.indexOf("{");
  const jsonEnd = jsonText.lastIndexOf("}");

  if (jsonStart < 0 || jsonEnd <= jsonStart) {
    throw new Error("The AI response did not contain a JSON object.");
  }

  return JSON.parse(jsonText.slice(jsonStart, jsonEnd + 1));
}
