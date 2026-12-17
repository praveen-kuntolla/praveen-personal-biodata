import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { PersonalBiodataConfig } from "@/data/personal-data";
import { getServerAdminSession } from "@/lib/server/auth";
import { publishAdminDraft, saveAdminDraft } from "@/lib/server/storage";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

export async function POST(request: Request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: PRIVATE_HEADERS },
    );
  }

  try {
    let incomingData: Partial<PersonalBiodataConfig> | undefined;
    try {
      const body = (await request.json()) as {
        data?: Partial<PersonalBiodataConfig>;
      };
      if (body?.data && typeof body.data === "object") {
        incomingData = body.data;
      }
    } catch {
      // Allow empty POST body to publish existing saved server draft
    }

    if (incomingData) {
      await saveAdminDraft(incomingData);
    }

    const publishedState = await publishAdminDraft();
    revalidatePath("/");
    revalidatePath("/preview");
    revalidatePath("/admin");

    return NextResponse.json(publishedState, { headers: PRIVATE_HEADERS });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to publish changes.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: PRIVATE_HEADERS },
    );
  }
}
