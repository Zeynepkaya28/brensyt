// Tells the app whether AI features are switched on (only yes/no, never the key).
export function GET() {
  return Response.json({ ai: Boolean(process.env.ANTHROPIC_API_KEY) }, { headers: { "Cache-Control": "no-store" } });
}
