import { functions, inngest, serve } from "@repo/workflow";
export const { GET, POST, PUT } = serve({ client: inngest, functions });
