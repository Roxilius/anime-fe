import "server-only";

import { animeSourceId } from "@/shared/sources";
import { resolveSamehadakuServer } from "@/shared/sources/samehadaku";

const SERVER_ID = /^[A-Za-z0-9-]{1,100}$/;

export type StreamResult = { status: 200; url: string } | { status: 400 | 404 | 502 };

/** Hanya untuk Samehadaku; sumber lain sudah memberi URL embed langsung. */
export async function resolveStream(serverId: string): Promise<StreamResult> {
  if (animeSourceId() !== "samehadaku") return { status: 404 };
  if (!SERVER_ID.test(serverId)) return { status: 400 };
  try {
    const url = await resolveSamehadakuServer(serverId);
    return url ? { status: 200, url } : { status: 404 };
  } catch {
    return { status: 502 };
  }
}
