import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { findPhotoQuick } from "@/lib/photos";

const CATEGORIES = [
  "Advocacy",
  "Capabilities research",
  "Career support",
  "Conceptual research",
  "Empirical research",
  "Forecasting",
  "Funding",
  "Governance",
  "Newsletter",
  "Podcast",
  "Research support",
  "Strategy",
  "Training and education",
];

const ORG_TYPES = [
  "Government",
  "University",
  "Think tank",
  "Private sector",
  "Not-for-profit",
  "International organisation",
  "Independent",
  "Other",
];

const SYSTEM_PROMPT = `You are a research assistant. Given a person's name, search for them and return up to 3 possible matches as a JSON array. Each match should use this schema:

{
  "name": "Full Name",
  "role": "Current job title",
  "org": "Current organisation name",
  "orgDomain": "example.com",
  "orgType": "Organisation type",
  "bio": "Two sentence bio.",
  "photoUrl": null,
  "twitterHandle": "handle_without_at_sign",
  "linkedinUrl": "https://linkedin.com/in/...",
  "category": "AI safety category"
}

IMPORTANT: For role and org, always use the person's MOST RECENT / CURRENT position. People change jobs frequently. Cross-reference multiple sources to find the latest information. If their LinkedIn profile shows a different role than other sources, prefer the LinkedIn data as it is most likely to be up to date. If you are unsure whether a role is current, note this in the bio.

For orgType, classify the organisation. Must be one of: ${ORG_TYPES.join(", ")}.

For category (AI safety category), choose the one that best describes the person's work relevant to AI safety and governance. Must be one of: ${CATEGORIES.join(", ")}. If the person does not work in AI safety/governance, use "Governance" as the default.

Set photoUrl to null (photos are handled separately).
For twitterHandle: find their X/Twitter handle if they have one. Just the handle, no @ sign. Set to null if unknown.
For linkedinUrl: find their LinkedIn profile URL if possible. Use the full URL (e.g. "https://linkedin.com/in/username"). Set to null if unknown.
If a person has no clear organisational affiliation, set org to "Independent", orgDomain to null, and orgType to "Independent".
For orgDomain, use just the domain (e.g. "openai.com"), not a full URL.

Return the matches as a JSON array. If you find multiple people with that name, return up to 3 distinct people. If you only find one clear match, return an array with one element.

Your final response MUST be ONLY the JSON array. No other text before or after it.`;

function extractJsonArray(text: string): unknown[] | null {
  const trimmed = text.trim();

  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) return parsed;
  } catch {}

  const fenced = trimmed.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  try {
    const parsed = JSON.parse(fenced);
    if (Array.isArray(parsed)) return parsed;
  } catch {}

  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(text.slice(start, end + 1));
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }

  const objStart = text.indexOf("{");
  const objEnd = text.lastIndexOf("}");
  if (objStart !== -1 && objEnd > objStart) {
    try {
      const parsed = JSON.parse(text.slice(objStart, objEnd + 1));
      if (parsed && parsed.name) return [parsed];
    } catch {}
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const { query, apiKey } = await request.json();
    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "Missing query" }, { status: 400 });
    }
    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json({ error: "Missing API key. Add your Anthropic API key in Settings." }, { status: 400 });
    }

    const client = new Anthropic({ apiKey });

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [
        {
          role: "user",
          content: `Look up "${query}". Search broadly -- they may work in any field. Return up to 3 possible matches as a JSON array.`,
        },
      ],
    });

    const textBlocks = response.content.filter((b) => b.type === "text");

    for (const block of textBlocks) {
      if (block.type !== "text") continue;
      const parsed = extractJsonArray(block.text);
      if (parsed && parsed.length > 0) {
        const enriched = await Promise.all(
          parsed.map(async (r: any) => {
            if (!r.photoUrl && r.name) {
              r.photoUrl = await findPhotoQuick(r.name, r.twitterHandle || null);
            }
            return r;
          })
        );
        return NextResponse.json({ results: enriched });
      }
    }

    const allText = textBlocks
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("\n---\n");
    console.error("Could not extract JSON from response. Text blocks:", allText);
    return NextResponse.json({ results: [] });
  } catch (err: any) {
    console.error("Search error:", err);
    const message = err?.status === 401
      ? "Invalid API key. Check your key in Settings."
      : "Search failed";
    return NextResponse.json({ error: message }, { status: err?.status || 500 });
  }
}
