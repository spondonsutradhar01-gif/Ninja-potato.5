import type { VercelRequest, VercelResponse } from "@vercel/node";
import { adminDb } from "../../src/lib/firebase-admin";

const ORDERS_COLL = "orders";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  try {
    const { customerName, customerPhone, deliveryAddress, items, totalAmount } = req.body || {};

    if (!customerName || !customerPhone || !deliveryAddress || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ status: "error", message: "Missing name, phone, address, or cart items." });
    }

    const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
    const now = new Date().toISOString().replace("T", " ").substring(0, 16);

    const order = {
      id: orderId,
      order_id: orderId,
      customerName,
      customerPhone,
      deliveryAddress,
      items,
      totalAmount: Number(totalAmount) || items.reduce((a: number, i: any) => a + i.price * i.quantity, 0),
      currency: "৳",
      paymentMethod: "Cash on Delivery",
      transactionId: "COD-" + orderId,
      status: "Pending Approval",
      paymentStatus: "N/A (Pay on Delivery)",
      createdAt: now,
      notes: "Customer will pay cash upon delivery.",
    };

    await adminDb.collection(ORDERS_COLL).doc(orderId).set(order);

    res.json({ status: "success", message: "Order placed! Pay cash when it arrives.", order });
  } catch (err) {
    console.error("Error creating COD order:", err);
    const debugMessage = err instanceof Error ? err.message : "Unknown server error";
    res.status(500).json({
      status: "error",
      message: "Could not place order right now.",
      // Only exposed outside production so real customers never see stack
      // details, but you can see the real cause while debugging on a
      // Preview deployment or locally.
      debug: process.env.NODE_ENV !== "production" ? debugMessage : undefined,
    });
  }
}
