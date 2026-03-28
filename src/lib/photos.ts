import Anthropic from "@anthropic-ai/sdk";

/**
 * Quick photo lookup via X/Twitter avatars (no API cost).
 */
export async function findPhotoQuick(
  name: string,
  twitterHandle: string | null
): Promise<string | null> {
  if (twitterHandle) {
    try {
      const url = `https://unavatar.io/x/${encodeURIComponent(twitterHandle)}?fallback=false`;
      const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(3000) });
      if (res.ok) return url;
    } catch {}
  }

  const parts = name.toLowerCase().split(/\s+/);
  if (parts.length >= 2) {
    const first = parts[0];
    const last = parts[parts.length - 1];
    const guesses = [
      `${first}${last}`,
      `${first}_${last}`,
      `${first}${last[0]}`,
    ];
    for (const handle of guesses) {
      try {
        const url = `https://unavatar.io/x/${encodeURIComponent(handle)}?fallback=false`;
        const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(3000) });
        if (res.ok) return url;
      } catch {}
    }
  }

  return null;
}

/**
 * Deep photo search using Claude + web search (costs 1 API call).
 * Falls back to quick X/Twitter lookup.
 */
export async function findPhotoDeep(
  name: string,
  org: string,
  twitterHandle: string | null,
  apiKey: string
): Promise<string | null> {
  const client = new Anthropic({ apiKey });

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 256,
      system: `You find profile photos of people. Given a person's name and organisation, search for a direct URL to their headshot or profile photo. Good sources: their organisation's team/about page, conference speaker pages, news articles with author photos, university faculty pages. Return ONLY the direct image URL (ending in .jpg, .jpeg, .png, or .webp). If you cannot find a working image URL, return the single word "null". No other text.`,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [
        {
          role: "user",
          content: `Find a headshot or profile photo URL for ${name} who works at ${org}.`,
        },
      ],
    });

    const textBlocks = response.content.filter((b) => b.type === "text");
    for (const block of textBlocks) {
      if (block.type !== "text") continue;
      const text = block.text.trim();
      if (text.startsWith("http") && /\.(jpe?g|png|webp)/i.test(text)) {
        return text;
      }
      const urlMatch = text.match(/https?:\/\/[^\s"'<>]+\.(jpe?g|png|webp)[^\s"'<>]*/i);
      if (urlMatch) return urlMatch[0];
    }
  } catch (err) {
    console.error("Photo search error:", err);
  }

  return findPhotoQuick(name, twitterHandle);
}
