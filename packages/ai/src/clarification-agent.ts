import { generateText, Output } from "ai";
import { z } from "zod";

export const clarificationOutputSchema = z.object({
  sufficient: z.boolean(),
  reasoning: z.string(),
  questions: z
    .array(
      z.object({
        question: z.string().min(8),
        category: z.enum(["USER", "PROBLEM", "SCOPE", "EDGE_CASE", "METRIC", "CONSTRAINT"]),
      }),
    )
    .max(6),
});
export type ClarificationOutput = z.infer<typeof clarificationOutputSchema>;

export async function runClarificationAgent(input: {
  title: string;
  description: string;
  businessValue?: string | null;
}) {
  const { output } = await generateText({
    model: process.env.AI_MODEL ?? "openai/gpt-5-mini",
    output: Output.object({ schema: clarificationOutputSchema }),
    system:
      "You are a rigorous product manager. Decide whether a feature is PRD-ready. Ask only high-value, non-duplicative questions. Return structured data.",
    prompt: JSON.stringify(input),
  });
  return clarificationOutputSchema.parse(output);
}
