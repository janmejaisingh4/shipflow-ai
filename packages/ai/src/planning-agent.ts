import { generateText, Output } from "ai";
import { z } from "zod";
const taskSchema = z.object({
  key: z.string(),
  parentKey: z.string().nullable(),
  type: z.enum(["EPIC", "TASK", "SUBTASK"]),
  title: z.string(),
  objective: z.string(),
  technicalDescription: z.string(),
  acceptanceCriteria: z.array(z.string()),
  estimate: z.number().int().min(1).max(21),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  dependencies: z.array(z.string()),
  labels: z.array(z.string()),
});
export const planningOutputSchema = z.object({ tasks: z.array(taskSchema).min(1) });
export async function runPlanningAgent(markdown: string) {
  const { output } = await generateText({
    model: process.env.AI_MODEL ?? "openai/gpt-5-mini",
    output: Output.object({ schema: planningOutputSchema }),
    system:
      "You are a staff engineer. Decompose the PRD into a practical epic/task/subtask hierarchy. Dependencies refer to task keys.",
    prompt: markdown,
  });
  return planningOutputSchema.parse(output);
}
