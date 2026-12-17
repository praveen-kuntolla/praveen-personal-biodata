import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/server/auth";
import {
  discardAdminDraft,
  StorageUnavailableError,
} from "@/lib/server/storage";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

export async function POST() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: PRIVATE_HEADERS },
    );
  }

  try {
    const state = await discardAdminDraft();
    revalidatePath("/preview");
    revalidatePath("/admin");
    return NextResponse.json(state, { headers: PRIVATE_HEADERS });
  } catch (err) {
    const status = err instanceof StorageUnavailableError ? err.statusCode : 500;
    const message =
      err instanceof Error ? err.message : "Failed to discard draft changes.";
    return NextResponse.json(
      { error: message },
      { status, headers: PRIVATE_HEADERS },
    );
  }
}
