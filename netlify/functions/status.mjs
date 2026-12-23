// Tells the app whether AI features are switched on (only yes/no, never the key).
export default async () => Response.json({ ai: Boolean(Netlify.env.get("ANTHROPIC_API_KEY")) }, { headers: { "Cache-Control": "no-store" } });

export const config = { path: "/api/status" };
