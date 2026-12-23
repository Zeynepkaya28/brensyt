// Supabase's free plan pauses a project after about a week without activity, which makes sign-up and
// sign-in fail. Vercel calls this once a day (see "crons" in vercel.json) so that does not happen.
import { PUBLIC_DEFAULTS } from "../lib/web.js";

export async function GET() {
  const url = process.env.SUPABASE_URL || PUBLIC_DEFAULTS.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || PUBLIC_DEFAULTS.SUPABASE_PUBLISHABLE_KEY;
  const res = await fetch(`${url}/rest/v1/profiles?select=user_id&limit=1`, { headers: { apikey: key } });
  console.log("keepalive:", res.status);
  return new Response(null, { status: res.ok ? 204 : 502 });
}
