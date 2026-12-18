export default async function handler(req, res) {

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {

    const { amount, name, email, phone } = req.body;

    // Keep only digits and use the last 10 (removes +91, spaces, dashes)
    const cleanPhone = String(phone || "").replace(/\D/g, "").slice(-10);

    if (!amount || amount <= 0 || !name || cleanPhone.length !== 10) {
      return res.status(400).json({
        error: "Missing or invalid order details (phone must be 10 digits)"
      });
    }

    // Build the site origin dynamically so this works on any domain
    const origin = `https://${req.headers.host}`;

    const orderId = "order_" + Date.now() + "_" + Math.floor(Math.random() * 10000);

    const response = await fetch("https://api.cashfree.com/pg/orders", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "x-client-id": process.env.CASHFREE_APP_ID,
        "x-client-secret": process.env.CASHFREE_SECRET_KEY,
        "x-api-version": "2025-01-01"
      },

      body: JSON.stringify({
        order_id: orderId,
        order_amount: Number(amount),
        order_currency: "INR",

        customer_details: {
          customer_id: "cust_" + Date.now(),
          customer_name: name,
          customer_email: email || "customer@example.com",
          customer_phone: cleanPhone
        },

        order_meta: {
          return_url: `${origin}/success.html?order_id={order_id}`
        }
      })
    });

    const data = await response.json();

    // Shows in Vercel -> Logs, helps find the real problem
    console.log("Cashfree status:", response.status, JSON.stringify(data));

    if (!response.ok || !data.payment_session_id) {
      return res.status(400).json({
        error: data.message || "Cashfree rejected the order",
        code: data.code
      });
    }

    return res.status(200).json(data);

  } catch (error) {

    console.error("create-order error:", error);

    return res.status(500).json({
      error: "Payment session creation failed"
    });

  }

}
