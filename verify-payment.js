export default async function handler(req, res) {

  try {

    const { order_id } = req.query;

    if (!order_id) {
      return res.status(400).json({ error: "order_id is required" });
    }

    const response = await fetch(
      `https://api.cashfree.com/pg/orders/${encodeURIComponent(order_id)}`,
      {
        method: "GET",
        headers: {
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
          "x-api-version": "2025-01-01"
        }
      }
    );

    const data = await response.json();

    console.log("Cashfree verify status:", response.status, JSON.stringify(data));

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || "Could not verify payment",
        code: data.code
      });
    }

    return res.status(200).json(data);

  } catch (error) {

    console.error("verify-payment error:", error);

    return res.status(500).json({ error: "Payment verification failed" });

  }

}
