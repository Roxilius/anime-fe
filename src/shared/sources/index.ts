import "server-only";

import { donghub } from "./donghub";
import { samehadaku } from "./samehadaku";
import type { CatalogId, SourceAdapter } from "./types";

const ADAPTERS: Record<CatalogId, SourceAdapter> = {
  anime: samehadaku,
  donghua: donghub,
};

export function getAdapter(catalog: CatalogId): SourceAdapter {
  return ADAPTERS[catalog];
}
