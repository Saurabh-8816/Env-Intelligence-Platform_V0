import { Router, type IRouter } from "express";
import healthRouter from "./health";
import metricsRouter from "./metrics";
import predictionsRouter from "./predictions";
import documentsRouter from "./documents";
import chatRouter from "./chat";
import alertsRouter from "./alerts";
import realdataRouter from "./realdata";
import riverbasinRouter from "./riverbasin";
import groundwaterRouter from "./groundwater";
import industrialRouter from "./industrial";
import carbonRouter from "./carbon";
import noiseRouter from "./noise";

const router: IRouter = Router();

router.use(healthRouter);
router.use(metricsRouter);
router.use(predictionsRouter);
router.use(documentsRouter);
router.use(chatRouter);
router.use(alertsRouter);
router.use(realdataRouter);
router.use(riverbasinRouter);
router.use(groundwaterRouter);
router.use(industrialRouter);
router.use(carbonRouter);
router.use(noiseRouter);

export default router;
