import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import type { ApiResponse } from "@/types";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("lq_session");
  return NextResponse.json<ApiResponse>({ success: true });
}
