import type { VercelRequest, VercelResponse } from "@vercel/node";
import { adminDb } from "../../src/lib/firebase-admin";
import { BKASH_BASE_URL, BKASH_APP_KEY, isBkashConfigured, getBkashToken } from "../_lib/bkash";

const PENDING_COLL = "pending_checkouts";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  try {
    if (!isBkashConfigured()) {
      return res.status(503).json({
        status: "error",
        message: "bKash is not configured on this server yet. Set BKASH_APP_KEY, BKASH_APP_SECRET, BKASH_USERNAME, and BKASH_PASSWORD.",
      });
    }

    const { customerName, customerPhone, deliveryAddress, items, totalAmount } = req.body || {};
    if (!customerName || !customerPhone || !deliveryAddress || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ status: "error", message: "Missing name, phone, address, or cart items." });
    }

    const amount = Number(totalAmount) || items.reduce((a: number, i: any) => a + i.price * i.quantity, 0);
    const appUrl = process.env.APP_URL || `https://${req.headers.host}`;
    const merchantInvoiceNumber = "NP-" + Date.now().toString().slice(-8);

    const idToken = await getBkashToken();
    const createRes = await fetch(`${BKASH_BASE_URL}/tokenized/checkout/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: idToken,
        "X-APP-Key": BKASH_APP_KEY,
      },
      body: JSON.stringify({
        mode: "0011",
        payerReference: customerPhone,
        callbackURL: `${appUrl}/api/bkash/callback`,
        amount: amount.toFixed(2),
        currency: "BDT",
        intent: "sale",
        merchantInvoiceNumber,
      }),
    });
    const createData: any = await createRes.json();

    if (!createData || !createData.paymentID || !createData.bkashURL) {
      console.error("bKash create-payment failed:", createData);
      return res.status(502).json({
        status: "error",
        message: createData?.statusMessage || createData?.msg || "bKash could not start this payment.",
      });
    }

    // Persist the checkout details in Firestore (keyed by bKash's own
    // paymentID) so /api/bkash/callback can build the real order once
    // bKash confirms payment — even though that request may land on a
    // completely different serverless instance than this one.
    await adminDb.collection(PENDING_COLL).doc(createData.paymentID).set({
      customerName,
      customerPhone,
      deliveryAddress,
      items,
      amount,
      createdAt: Date.now(),
    });

    res.json({ status: "success", bkashURL: createData.bkashURL, paymentID: createData.paymentID });
  } catch (err) {
    console.error("Error creating bKash payment:", err);
    res.status(500).json({ status: "error", message: "Could not start bKash payment right now." });
  }
}
