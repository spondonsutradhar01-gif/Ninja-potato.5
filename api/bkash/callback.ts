import type { VercelRequest, VercelResponse } from "@vercel/node";
import { adminDb } from "../../src/lib/firebase-admin";
import { BKASH_BASE_URL, BKASH_APP_KEY, getBkashToken } from "../_lib/bkash";

const PENDING_COLL = "pending_checkouts";
const ORDERS_COLL = "orders";
const PAYMENTS_COLL = "payments";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const paymentID = (req.query.paymentID as string) || (req.body?.paymentID as string);
  const status = (req.query.status as string) || (req.body?.status as string) || "failure";
  const appUrl = process.env.APP_URL || `https://${req.headers.host}`;

  const redirectWith = (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    res.redirect(302, `${appUrl}/?${qs}`);
  };

  if (!paymentID) {
    return redirectWith({ bkash: "failed", reason: "missing_payment_id" });
  }

  const pendingRef = adminDb.collection(PENDING_COLL).doc(paymentID);

  if (status !== "success") {
    await pendingRef.delete().catch(() => {});
    return redirectWith({ bkash: status === "cancel" ? "cancelled" : "failed" });
  }

  try {
    const pendingSnap = await pendingRef.get();
    const pending = pendingSnap.exists ? pendingSnap.data() : null;

    const idToken = await getBkashToken();
    const executeRes = await fetch(`${BKASH_BASE_URL}/tokenized/checkout/execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: idToken,
        "X-APP-Key": BKASH_APP_KEY,
      },
      body: JSON.stringify({ paymentID }),
    });
    const executeData: any = await executeRes.json();

    if (!executeData || executeData.transactionStatus !== "Completed" || !executeData.trxID) {
      console.error("bKash execute-payment did not complete:", executeData);
      await pendingRef.delete().catch(() => {});
      return redirectWith({ bkash: "failed", reason: "not_completed" });
    }

    // executeData.trxID is bKash's REAL transaction ID — this is what
    // shows up in the admin dashboard's Transactions view.
    const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
    const now = new Date().toISOString().replace("T", " ").substring(0, 16);
    const details = pending || {
      customerName: "Ninja Potato Customer",
      customerPhone: executeData.customerMsisdn || "",
      deliveryAddress: "Not provided",
      items: [],
      amount: Number(executeData.amount) || 0,
    };

    const order = {
      id: orderId,
      order_id: orderId,
      customerName: details.customerName,
      customerPhone: details.customerPhone,
      deliveryAddress: details.deliveryAddress,
      items: details.items,
      totalAmount: details.amount,
      currency: "৳",
      paymentMethod: "bKash",
      transactionId: executeData.trxID,
      status: "Pending Approval",
      paymentStatus: "Verified",
      createdAt: now,
      notes: "Paid via bKash Tokenized Checkout (auto-verified by bKash).",
    };
    const payment = {
      id: "tx-" + Date.now(),
      payment_id: "tx-" + Date.now(),
      order_id: orderId,
      orderId,
      transaction_id: executeData.trxID,
      transactionId: executeData.trxID,
      customerName: details.customerName,
      amount: details.amount,
      currency: "৳",
      paymentMethod: "bKash",
      status: "Verified",
      timestamp: now,
      gatewayRef: paymentID,
      note: `bKash payment executed successfully for ${details.customerPhone}`,
    };

    await adminDb.collection(ORDERS_COLL).doc(orderId).set(order);
    await adminDb.collection(PAYMENTS_COLL).doc(payment.id).set(payment);
    await pendingRef.delete().catch(() => {});

    return redirectWith({ bkash: "success", orderId, trx: executeData.trxID });
  } catch (err) {
    console.error("Error executing bKash payment:", err);
    await pendingRef.delete().catch(() => {});
    return redirectWith({ bkash: "failed", reason: "server_error" });
  }
}
