import { Router } from "express";
import { getRoot } from "../controllers/rootController.mjs";
import { logRequests } from "../middlewares/loggerMid.mjs";

const router = Router();

router.route('/').get(logRequests, getRoot);

export default router;
