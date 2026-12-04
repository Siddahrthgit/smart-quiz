import { Router } from "express";
import rateLimit from "express-rate-limit";
import { timingSafeEqual } from "node:crypto";
import { requireAuth } from "../middleware/auth.middleware";
import { enqueuePosts, getSocialStatus, listPosts, publishDuePosts } from "../services/social-autopilot.service";

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

function validRunnerToken(supplied: string | undefined): boolean {
  const expected = process.env.SOCIAL_AUTOPILOT_RUNNER_TOKEN;
  if (!expected || !supplied) return false;
  const expectedBuffer = Buffer.from(expected, "utf8");
  const suppliedBuffer = Buffer.from(supplied, "utf8");
  return expectedBuffer.length === suppliedBuffer.length && timingSafeEqual(expectedBuffer, suppliedBuffer);
}

// Machine-triggered publishing is separated from ordinary user sessions.
router.post("/run", limiter, async (req, res) => {
  if (!validRunnerToken(req.header("x-social-runner-token"))) {
    return res.status(401).json({ message: "Unauthorized runner." });
  }
  return res.json(await publishDuePosts());
});

router.use(requireAuth);

function authenticatedUserId(req: Parameters<typeof requireAuth>[0]): string | undefined {
  const user = (req as typeof req & { user?: { id?: string } }).user;
  return typeof user?.id === "string" && user.id.trim() ? user.id : undefined;
}

router.get("/status", limiter, (_req, res) => {
  res.json(getSocialStatus());
});

router.get("/posts", limiter, async (req, res) => {
  const userId = authenticatedUserId(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  res.json({ posts: await listPosts(userId) });
});

router.post("/posts", limiter, async (req, res) => {
  const userId = authenticatedUserId(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const posts = Array.isArray(req.body?.posts) ? req.body.posts : [];
  if (!posts.length || posts.length > 50) return res.status(400).json({ message: "Provide 1–50 scheduled posts." });
  for (const post of posts) {
    if (!post || !["youtube", "facebook", "instagram", "tiktok"].includes(post.platform)) {
      return res.status(400).json({ message: "Unsupported social platform." });
    }
    if (typeof post.text !== "string" || !post.text.trim() || typeof post.scheduledAt !== "string" || !Number.isFinite(Date.parse(post.scheduledAt))) {
      return res.status(400).json({ message: "Each post requires valid text and scheduledAt." });
    }
  }
  const created = await enqueuePosts(userId, posts);
  res.status(201).json({ posts: created });
});

export default router;
