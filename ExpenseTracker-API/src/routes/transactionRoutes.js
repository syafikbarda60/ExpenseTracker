import express from "express";
import { TransactionController } from "../controllers/transactionController.js";

const router = express.Router();

router.get("/", TransactionController.getAll);
router.get("/statistics", TransactionController.getStatistics);
router.get("/type/:type", TransactionController.getByType);
router.get("/:id", TransactionController.getById);
router.post("/", TransactionController.create);
router.put("/:id", TransactionController.update);
router.delete("/:id", TransactionController.remove);

export default router;