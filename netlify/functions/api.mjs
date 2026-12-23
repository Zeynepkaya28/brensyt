// Brensyt AI endpoints on Netlify: /api/chat, /api/json, /api/dates. The logic is in lib/web.js.
import { createHandler } from "../../lib/web.js";

export default createHandler((name) => Netlify.env.get(name));

export const config = { path: ["/api/chat", "/api/json", "/api/dates"], method: ["POST"] };
