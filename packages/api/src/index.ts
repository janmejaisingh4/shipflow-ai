import { router } from "./trpc";
import { authRouter } from "./routers/auth.router";
import { organizationRouter } from "./routers/organization.router";
import { workspaceRouter } from "./routers/workspace.router";
import { projectRouter } from "./routers/project.router";
import { dashboardRouter } from "./routers/dashboard.router";
import { featureRequestRouter } from "./routers/featureRequest.router";
import { clarificationRouter } from "./routers/clarification.router";
import { prdRouter } from "./routers/prd.router";
import { taskRouter } from "./routers/task.router";
export const appRouter = router({
  auth: authRouter,
  organization: organizationRouter,
  workspace: workspaceRouter,
  project: projectRouter,
  dashboard: dashboardRouter,
  featureRequest: featureRequestRouter,
  clarification: clarificationRouter,
  prd: prdRouter,
  task: taskRouter,
});
export type AppRouter = typeof appRouter;
export { appRouter as serverRouter };
export {
  createContext,
  protectedProcedure,
  publicProcedure,
  organizationProcedure,
  workspaceProcedure,
} from "./trpc";
export * from "./permissions";
