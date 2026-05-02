import { Router, type IRouter } from "express";
import healthRouter from "./health";
import metricsRouter from "./metrics";
import predictionsRouter from "./predictions";
import documentsRouter from "./documents";
import chatRouter from "./chat";
import alertsRouter from "./alerts";
import realdataRouter from "./realdata";

const router: IRouter = Router();

router.use(healthRouter);
router.use(metricsRouter);
router.use(predictionsRouter);
router.use(documentsRouter);
router.use(chatRouter);
router.use(alertsRouter);
router.use(realdataRouter);

export default router;
