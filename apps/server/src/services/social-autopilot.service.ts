import fs from "node:fs/promises";
import path from "node:path";

export type SocialPlatform = "youtube" | "facebook" | "instagram" | "tiktok";

export type SocialPost = {
  id: string;
  userId: string;
  platform: SocialPlatform;
  text: string;
  mediaUrl?: string;
  scheduledAt: string;
  status: "queued" | "processing" | "published" | "failed";
  externalId?: string;
  error?: string;
};

const dataDir = path.resolve(process.env.SOCIAL_DATA_DIR || path.join(process.cwd(), "data"));
const queueFile = path.join(dataDir, "social-autopilot.json");

// Serialize read-modify-write operations within this single server process.
let queueLock: Promise<void> = Promise.resolve();
async function withQueueLock<T>(operation: () => Promise<T>): Promise<T> {
  const previous = queueLock;
  let release!: () => void;
  queueLock = new Promise<void>((resolve) => { release = resolve; });
  await previous;
  try { return await operation(); }
  finally { release(); }
}

async function readQueue(): Promise<SocialPost[]> {
  try {
    const value: unknown = JSON.parse(await fs.readFile(queueFile, "utf8"));
    return Array.isArray(value) ? value.filter((post): post is SocialPost =>
      Boolean(post && typeof post === "object" && typeof (post as SocialPost).id === "string")
    ) : [];
  } catch {
    return [];
  }
}

async function writeQueue(posts: SocialPost[]) {
  await fs.mkdir(dataDir, { recursive: true });
  const temporaryFile = `${queueFile}.tmp`;
  await fs.writeFile(temporaryFile, JSON.stringify(posts, null, 2), { encoding: "utf8", mode: 0o600 });
  await fs.rename(temporaryFile, queueFile);
}

function configured(platform: SocialPlatform): boolean {
  if (platform === "youtube") return false; // OAuth credentials exist, but the resumable upload adapter is not implemented.
  if (platform === "facebook" || platform === "instagram") return Boolean(process.env.META_ACCESS_TOKEN && process.env.META_PAGE_ID && (platform === "facebook" || process.env.INSTAGRAM_USER_ID));
  return Boolean(process.env.TIKTOK_ACCESS_TOKEN);
}

export function getSocialStatus() {
  return {
    autonomousMode: process.env.SOCIAL_AUTOPILOT_ENABLED === "true",
    platforms: {
      youtube: { configured: false, supported: false },
      facebook: { configured: configured("facebook"), supported: true },
      instagram: { configured: configured("instagram"), supported: true },
      tiktok: { configured: configured("tiktok"), supported: true },
    },
  };
}

export async function enqueuePosts(userId: string, posts: Omit<SocialPost, "id" | "userId" | "status">[]) {
  if (!userId.trim()) throw new Error("A valid owner is required to enqueue social posts.");
  return withQueueLock(async () => {
    const current = await readQueue();
    const created = posts.map((post) => ({
      ...post,
      userId,
      id: `social_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      status: "queued" as const,
    }));
    await writeQueue([...current, ...created]);
    return created;
  });
}

export async function listPosts(userId: string) {
  if (!userId.trim()) return [];
  return (await readQueue()).filter((post) => post.userId === userId);
}

async function publishFacebook(post: SocialPost) {
  const token = process.env.META_ACCESS_TOKEN!;
  const pageId = process.env.META_PAGE_ID!;
  const body = new URLSearchParams({ message: post.text, access_token: token });
  const response = await fetch(`https://graph.facebook.com/v24.0/${pageId}/feed`, { method: "POST", body });
  if (!response.ok) throw new Error(`Facebook publish failed: ${response.status}`);
}

async function publishInstagram(post: SocialPost) {
  if (!post.mediaUrl) throw new Error("Instagram publishing requires a public mediaUrl.");
  const token = process.env.META_ACCESS_TOKEN!;
  const userId = process.env.INSTAGRAM_USER_ID!;
  const create = new URLSearchParams({ image_url: post.mediaUrl, caption: post.text, access_token: token });
  const container = await fetch(`https://graph.facebook.com/v24.0/${userId}/media`, { method: "POST", body: create });
  if (!container.ok) throw new Error(`Instagram media container failed: ${container.status}`);
  const { id } = await container.json() as { id?: string };
  if (!id) throw new Error("Instagram did not return a media container id.");
  const publish = new URLSearchParams({ creation_id: id, access_token: token });
  const result = await fetch(`https://graph.facebook.com/v24.0/${userId}/media_publish`, { method: "POST", body: publish });
  if (!result.ok) throw new Error(`Instagram publish failed: ${result.status}`);
}

async function publishTikTok(post: SocialPost): Promise<{ status: "processing"; externalId: string }> {
  if (!post.mediaUrl) throw new Error("TikTok publishing requires a video asset.");
  const response = await fetch("https://open.tiktokapis.com/v2/post/publish/video/init/", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.TIKTOK_ACCESS_TOKEN}`, "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({ post_info: { title: post.text, privacy_level: "PUBLIC_TO_EVERYONE", disable_duet: false, disable_comment: false, disable_stitch: false }, source_info: { source: "PULL_FROM_URL", video_url: post.mediaUrl } }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`TikTok publish init failed: ${response.status}`);
  const payload = await response.json() as { data?: { publish_id?: string }; error?: { code?: string; message?: string } };
  if (payload.error?.code && payload.error.code !== "ok") {
    throw new Error(`TikTok publish init failed: ${payload.error.message || payload.error.code}`);
  }
  if (!payload.data?.publish_id) throw new Error("TikTok did not return a publish id; publication cannot be tracked.");
  // TikTok's init response only acknowledges submission. It does not prove the video is live.
  return { status: "processing", externalId: payload.data.publish_id };
}

async function publishYouTube(_post: SocialPost): Promise<never> {
  throw new Error("YouTube video publishing is disabled until the resumable-upload adapter is implemented.");
}

export async function publishPost(post: SocialPost): Promise<{ status: "published" | "processing"; externalId?: string }> {
  if (!configured(post.platform)) throw new Error(`${post.platform} is not configured or supported.`);
  if (post.platform === "facebook") { await publishFacebook(post); return { status: "published" }; }
  if (post.platform === "instagram") { await publishInstagram(post); return { status: "published" }; }
  if (post.platform === "tiktok") return publishTikTok(post);
  return publishYouTube(post);
}

export async function publishDuePosts() {
  if (process.env.SOCIAL_AUTOPILOT_ENABLED !== "true") return { attempted: 0, published: 0, processing: 0 };
  return withQueueLock(async () => {
    const posts = await readQueue();
    const now = Date.now();
    let published = 0;
    let processing = 0;
    let attempted = 0;
    for (const post of posts) {
      // Legacy queue entries without an owner are intentionally not publishable.
      if (!post.userId || post.status !== "queued" || new Date(post.scheduledAt).getTime() > now) continue;
      attempted++;
      try {
        const outcome = await publishPost(post);
        post.status = outcome.status;
        if (outcome.externalId) post.externalId = outcome.externalId;
        post.error = undefined;
        if (outcome.status === "published") published++;
        else processing++;
      } catch (error) {
        post.status = "failed";
        post.error = error instanceof Error ? error.message : "Unknown publishing error";
      }
    }
    await writeQueue(posts);
    return { attempted, published, processing };
  });
}
