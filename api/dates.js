// Vercel function for /api/dates. The logic is in lib/web.js.
import { createHandler } from "../lib/web.js";

export const POST = createHandler((name) => process.env[name]);
