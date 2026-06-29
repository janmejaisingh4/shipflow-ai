import { router, protectedProcedure } from "../trpc";
export const authRouter = router({ session: protectedProcedure.query(({ ctx }) => ctx.session) });
