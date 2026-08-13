import type { VercelRequest, VercelResponse } from "@vercel/node";

// Quick diagnostic endpoint: if this 404s, Vercel Functions aren't being
// deployed/routed at all (a project config problem). If this works but
// /api/orders/cod fails, the problem is isolated to that function or its
// Firebase Admin setup.
export default function handler(req: VercelRequest, res: VercelResponse) {
  return res.status(200).json({
    status: "success",
    message: "API is working",
    timestamp: new Date().toISOString(),
  });
}
