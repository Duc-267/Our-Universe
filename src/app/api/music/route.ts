import { developmentPlaylist } from "@/features/music/development-library";
import { hostedPlaylist } from "@/features/music/hosted-library";
import { currentCoupleId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  if (process.env.NODE_ENV === "development") {
    return Response.json({ tracks: await developmentPlaylist() });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub;
    if (error || !userId) return Response.json({ tracks: [] });
    const coupleId = await currentCoupleId(supabase, userId);
    if (!coupleId) return Response.json({ tracks: [] });
    return Response.json({ tracks: await hostedPlaylist(coupleId) });
  } catch {
    return Response.json({ tracks: [] }, { status: 503 });
  }
}
