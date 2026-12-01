import fs from "node:fs/promises";
import path from "node:path";

export type SocialPlatform = "youtube" | "facebook" | "instagram" | "tiktok";

export type SocialPost = {
  id: string;
  platform: SocialPlatform;
  text: string;
  mediaUrl?: string;
  scheduledAt: string;
  status: "queued" | "published" | "failed";
  error?: string;
};

const dataDir = path.resolve(process.env.SOCIAL_DATA_DIR || path.join(process.cwd(), "data"));
const queueFile = path.join(dataDir, "social-autopilot.json");

async function readQueue(): Promise<SocialPost[]> {
  try { return JSON.parse(await fs.readFile(queueFile, "utf8")) as SocialPost[]; }
  catch { return []; }
}

async function writeQueue(posts: SocialPost[]) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(queueFile, JSON.stringify(posts, null, 2), "utf8");
}

function configured(platform: SocialPlatform): boolean {
  if (platform === "youtube") return Boolean(process.env.YOUTUBE_ACCESS_TOKEN && process.env.YOUTUBE_REFRESH_TOKEN);
  if (platform === "facebook" || platform === "instagram") return Boolean(process.env.META_ACCESS_TOKEN && process.env.META_PAGE_ID && (platform === "facebook" || process.env.INSTAGRAM_USER_ID));
  return Boolean(process.env.TIKTOK_ACCESS_TOKEN);
}

export function getSocialStatus() {
  return {
    autonomousMode: process.env.SOCIAL_AUTOPILOT_ENABLED === "true",
    platforms: {
      youtube: { configured: configured("youtube") },
      facebook: { configured: configured("facebook") },
      instagram: { configured: configured("instagram") },
      tiktok: { configured: configured("tiktok") },
    },
  };
}

export async function enqueuePosts(posts: Omit<SocialPost, "id" | "status">[]) {
  const current = await readQueue();
  const created = posts.map((post) => ({
    ...post,
    id: `social_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    status: "queued" as const,
  }));
  await writeQueue([...current, ...created]);
  return created;
}

export async function listPosts() {
  return readQueue();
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

async function publishTikTok(post: SocialPost) {
  if (!post.mediaUrl) throw new Error("TikTok publishing requires a video asset.");
  const response = await fetch("https://open.tiktokapis.com/v2/post/publish/video/init/", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.TIKTOK_ACCESS_TOKEN}`, "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({ post_info: { title: post.text, privacy_level: "PUBLIC_TO_EVERYONE", disable_duet: false, disable_comment: false, disable_stitch: false }, source_info: { source: "PULL_FROM_URL", video_url: post.mediaUrl } }),
  });
  if (!response.ok) throw new Error(`TikTok publish init failed: ${response.status}`);
}

async function publishYouTube(post: SocialPost) {
  throw new Error("YouTube video publishing is enabled only after the resumable-upload adapter is configured.");
}

export async function publishPost(post: SocialPost) {
  if (!configured(post.platform)) throw new Error(`${post.platform} is not configured.`);
  if (post.platform === "facebook") return publishFacebook(post);
  if (post.platform === "instagram") return publishInstagram(post);
  if (post.platform === "tiktok") return publishTikTok(post);
  return publishYouTube(post);
}

export async function publishDuePosts() {
  if (process.env.SOCIAL_AUTOPILOT_ENABLED !== "true") return { attempted: 0, published: 0 };
  const posts = await readQueue();
  const now = Date.now();
  let published = 0;
  let attempted = 0;
  for (const post of posts) {
    if (post.status !== "queued" || new Date(post.scheduledAt).getTime() > now) continue;
    attempted++;
    try {
      await publishPost(post);
      post.status = "published";
      post.error = undefined;
      published++;
    } catch (error) {
      post.status = "failed";
      post.error = error instanceof Error ? error.message : "Unknown publishing error";
    }
  }
  await writeQueue(posts);
  return { attempted, published };
}
