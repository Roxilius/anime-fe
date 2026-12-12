import { resolveStream } from "@/features/watch/server";

export async function GET(_request: Request, ctx: RouteContext<"/api/stream/[serverId]">) {
  const { serverId } = await ctx.params;
  const result = await resolveStream(serverId);
  if (result.status !== 200) {
    return Response.json({ error: "server tidak tersedia" }, { status: result.status, headers: { "Cache-Control": "no-store" } });
  }
  return Response.json(
    { url: result.url },
    { headers: { "Cache-Control": "public, max-age=300, s-maxage=600, stale-while-revalidate=600" } },
  );
}
