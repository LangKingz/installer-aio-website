import { connection, NextResponse } from "next/server";
import {
  getCombinedReleaseStats,
  incrementDownloadStats,
} from "@/lib/download-stats-server";

export async function GET() {
  await connection();
  const payload = await getCombinedReleaseStats();

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST() {
  const result = await incrementDownloadStats();

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
