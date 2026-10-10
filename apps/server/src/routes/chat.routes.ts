import { Router } from "express";
import { chatWithIIA } from "../controllers/chat.controller";

const router = Router();

router.post("/", chatWithIIA);

export default router;
