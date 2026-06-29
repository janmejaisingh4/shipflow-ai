import { generateText, Output } from "ai";
import { z } from "zod";

export const prdOutputSchema = z.object({
  title: z.string(),
  sections: z.object({
    executiveSummary: z.string(),
    problemStatement: z.string(),
    goals: z.array(z.string()),
    nonGoals: z.array(z.string()),
    personas: z.array(z.string()),
    userStories: z.array(z.string()),
    functionalRequirements: z.array(z.string()),
    nonFunctionalRequirements: z.array(z.string()),
    acceptanceCriteria: z.array(z.string()),
    edgeCases: z.array(z.string()),
    technicalNotes: z.array(z.string()),
    risks: z.array(z.string()),
    successMetrics: z.array(z.string()),
    rolloutStrategy: z.array(z.string()),
  }),
  markdown: z.string(),
});
export async function runPrdAgent(input: {
  feature: { title: string; description: string; businessValue?: string | null };
  clarifications: { question: string; answer: string | null }[];
}) {
  const { output } = await generateText({
    model: process.env.AI_MODEL ?? "openai/gpt-5-mini",
    output: Output.object({ schema: prdOutputSchema }),
    system:
      "You are a senior product manager. Produce a complete, internally consistent PRD. The markdown must contain all fourteen requested sections.",
    prompt: JSON.stringify(input),
  });
  return prdOutputSchema.parse(output);
}
