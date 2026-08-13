import type { VercelRequest, VercelResponse } from "@vercel/node";
import { adminDb } from "../src/lib/firebase-admin";
import { MENU_SEED } from "../menu-seed";

const MENU_COLL = "menu";

async function seedMenuIfEmpty() {
  const snap = await adminDb.collection(MENU_COLL).limit(1).get();
  if (!snap.empty) return;
  const batch = adminDb.batch();
  for (const item of MENU_SEED) {
    batch.set(adminDb.collection(MENU_COLL).doc(item.id), { ...item, isAvailable: true });
  }
  await batch.commit();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }
  try {
    await seedMenuIfEmpty();
    const snap = await adminDb.collection(MENU_COLL).get();
    const menu_items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json({ status: "success", restaurant: "Ninja Potato", location: "Banani, Dhaka", menu_items });
  } catch (err) {
    console.error("Error reading menu from Firestore:", err);
    res.status(500).json({ status: "error", message: "Could not load menu right now." });
  }
}
