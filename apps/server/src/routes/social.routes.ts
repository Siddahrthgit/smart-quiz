import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.middleware";
import { enqueuePosts, getSocialStatus, listPosts, publishDuePosts } from "../services/social-autopilot.service";

const router = Router();
router.use(requireAuth);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

router.get("/status", limiter, (_req, res) => {
  res.json(getSocialStatus());
});

router.get("/posts", limiter, async (_req, res) => {
  res.json({ posts: await listPosts() });
});

router.post("/posts", limiter, async (req, res) => {
  const posts = Array.isArray(req.body?.posts) ? req.body.posts : [];
  if (!posts.length || posts.length > 50) return res.status(400).json({ message: "Provide 1–50 scheduled posts." });
  for (const post of posts) {
    if (!["youtube", "facebook", "instagram", "tiktok"].includes(post.platform)) {
      return res.status(400).json({ message: "Unsupported social platform." });
    }
    if (!post.text || !post.scheduledAt) return res.status(400).json({ message: "Each post requires text and scheduledAt." });
  }
  const created = await enqueuePosts(posts);
  res.status(201).json({ posts: created });
});

router.post("/run", limiter, async (_req, res) => {
  res.json(await publishDuePosts());
});

export default router;
