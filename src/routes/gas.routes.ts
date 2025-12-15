import { Router } from "express";

import { getCurrentGas, getGasHistory } from "../controllers/gas.controller";

const router = Router();

router.get("/gas", getCurrentGas);
router.get("/gas/history", getGasHistory);

export default router;

