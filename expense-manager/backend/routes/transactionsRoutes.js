import { Router } from "express";
import { list, create, remove, summary, meta } from "../controllers/transactionsController.js";
import requireAuth from "../middleware/auth.js";

const router = Router();
router.get("/meta", meta);
router.use(requireAuth);
router.get("/", list);
router.get("/summary", summary);
router.post("/", create);
router.delete("/:id", remove);
export default router;
