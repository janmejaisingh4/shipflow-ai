import { eventType, Inngest, staticSchema } from "inngest";
export const clarificationRequested = eventType("shipflow/clarification.requested", {
  schema: staticSchema<{ featureRequestId: string; workflowId: string }>(),
});
export const prdRequested = eventType("shipflow/prd.requested", {
  schema: staticSchema<{ featureRequestId: string; workflowId: string }>(),
});
export const tasksRequested = eventType("shipflow/tasks.requested", {
  schema: staticSchema<{ prdId: string; workflowId: string }>(),
});
export const inngest = new Inngest({ id: "shipflow-ai" });
