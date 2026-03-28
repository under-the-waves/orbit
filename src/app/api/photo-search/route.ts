import { NextResponse } from "next/server";
import { findPhotoDeep } from "@/lib/photos";

export async function POST(request: Request) {
  try {
    const { name, org, twitterHandle, apiKey } = await request.json();
    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "Missing name" }, { status: 400 });
    }
    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json({ error: "Missing API key" }, { status: 400 });
    }

    const photoUrl = await findPhotoDeep(
      name,
      org || "Unknown",
      twitterHandle || null,
      apiKey
    );

    return NextResponse.json({ photoUrl });
  } catch (err) {
    console.error("Photo search error:", err);
    return NextResponse.json({ error: "Photo search failed" }, { status: 500 });
  }
}
