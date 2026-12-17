import { NextResponse } from "next/server";
import { PersonalBiodataConfig } from "@/data/personal-data";
import { getServerAdminSession } from "@/lib/server/auth";
import {
  getAdminCmsState,
  saveAdminDraft,
  StorageUnavailableError,
} from "@/lib/server/storage";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: PRIVATE_HEADERS },
    );
  }

  try {
    const state = await getAdminCmsState();
    return NextResponse.json(state, { headers: PRIVATE_HEADERS });
  } catch (err) {
    const status = err instanceof StorageUnavailableError ? err.statusCode : 500;
    const message =
      err instanceof Error ? err.message : "Failed to load draft state.";
    return NextResponse.json(
      { error: message },
      { status, headers: PRIVATE_HEADERS },
    );
  }
}

export async function PUT(request: Request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: PRIVATE_HEADERS },
    );
  }

  try {
    const body = (await request.json()) as {
      data?: Partial<PersonalBiodataConfig>;
    };
    if (!body?.data || typeof body.data !== "object") {
      return NextResponse.json(
        { error: "Missing draft payload." },
        { status: 400, headers: PRIVATE_HEADERS },
      );
    }

    const updated = await saveAdminDraft(body.data);
    return NextResponse.json(updated, { headers: PRIVATE_HEADERS });
  } catch (err) {
    const status = err instanceof StorageUnavailableError ? err.statusCode : 500;
    const message =
      err instanceof Error ? err.message : "Failed to save draft.";
    return NextResponse.json(
      { error: message },
      { status, headers: PRIVATE_HEADERS },
    );
  }
}
