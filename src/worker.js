const PLAN_CONFIG = {
  pro_30: { amount: 19900, days: 30, label: "CareerPilot Pro 30-day pass" },
  pro_lifetime: { amount: 49900, days: 36500, label: "CareerPilot Pro lifetime" }
};
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
const validEmail = value => typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
function hex(buffer) { return [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, "0")).join(""); }
async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
}
async function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function createAccessToken(secret, payload) {
  const body = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(payload)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  return `${body}.${await hmacHex(secret, body)}`;
}
async function verifyAccessToken(secret, token) {
  if (!token || typeof token !== "string" || token.length > 3000) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature || !await safeEqual(signature, await hmacHex(secret, body))) return null;
  try {
    const normalized = body.replace(/-/g,"+").replace(/_/g,"/");
    const raw = atob(normalized + "=".repeat((4-normalized.length%4)%4));
    const payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0))));
    return payload.exp > Math.floor(Date.now()/1000) ? payload : null;
  } catch (_) { return null; }
}
async function razorpayRequest(env, path, method = "GET", body) {
  const auth = btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: { "Authorization": `Basic ${auth}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.description || "Payment provider request failed.");
  return data;
}
async function createOrder(request, env) {
  const body = await request.json().catch(() => null);
  if (!body || !validEmail(body.email) || !PLAN_CONFIG[body.plan]) return json({ error: "Invalid plan or email address." }, 400);
  const plan = PLAN_CONFIG[body.plan];
  const receipt = `cp_${crypto.randomUUID().replace(/-/g,"").slice(0,20)}`;
  try {
    const order = await razorpayRequest(env, "/orders", "POST", {
      amount: plan.amount, currency: "INR", receipt,
      notes: { email: body.email.toLowerCase(), plan: body.plan, product: "CareerPilot AI" }
    });
    await env.PAYMENTS_DB.prepare(
      "INSERT INTO orders (order_id,email,plan,amount,currency,status,created_at) VALUES (?,?,?,?,?,?,?)"
    ).bind(order.id, body.email.toLowerCase(), body.plan, plan.amount, "INR", "created", new Date().toISOString()).run();
    return json({ keyId: env.RAZORPAY_KEY_ID, orderId: order.id, amount: plan.amount, currency: "INR" });
  } catch (error) {
    return json({ error: error.message || "Could not create payment order." }, 502);
  }
}
async function verifyPayment(request, env) {
  const body = await request.json().catch(() => null);
  if (!body || !validEmail(body.email) || !PLAN_CONFIG[body.plan] ||
      !body.razorpay_order_id || !body.razorpay_payment_id || !body.razorpay_signature) {
    return json({ error: "Payment verification details are incomplete." }, 400);
  }
  const order = await env.PAYMENTS_DB.prepare(
    "SELECT order_id,email,plan,amount,status FROM orders WHERE order_id = ?"
  ).bind(body.razorpay_order_id).first();
  if (!order || order.email !== body.email.toLowerCase() || order.plan !== body.plan ||
      order.amount !== PLAN_CONFIG[body.plan].amount) return json({ error: "Order could not be matched." }, 400);
  const expected = await hmacHex(env.RAZORPAY_KEY_SECRET, `${order.order_id}|${body.razorpay_payment_id}`);
  if (!await safeEqual(expected, body.razorpay_signature)) return json({ error: "Payment signature is invalid." }, 400);
  try {
    const payment = await razorpayRequest(env, `/payments/${encodeURIComponent(body.razorpay_payment_id)}`);
    if (payment.order_id !== order.order_id || payment.status !== "captured" ||
        payment.amount !== order.amount || payment.currency !== "INR") {
      return json({ error: "Payment is not captured or does not match this order. If money was debited, contact support." }, 409);
    }
    await env.PAYMENTS_DB.prepare(
      "UPDATE orders SET status = 'paid', payment_id = ?, paid_at = ? WHERE order_id = ?"
    ).bind(payment.id, new Date().toISOString(), order.order_id).run();
    const days = PLAN_CONFIG[order.plan].days;
    const now = Math.floor(Date.now()/1000);
    const payload = { email: order.email, plan: order.plan, exp: order.plan === "pro_lifetime" ? now + days*86400 : now + days*86400, iat: now, paymentId: payment.id };
    const accessToken = await createAccessToken(env.ACCESS_TOKEN_SECRET, payload);
    return json({ verified: true, accessToken, plan: order.plan });
  } catch (error) {
    return json({ error: error.message || "Could not confirm payment status." }, 502);
  }
}
async function checkAccess(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const payload = await verifyAccessToken(env.ACCESS_TOKEN_SECRET, token);
  if (!payload) return json({ active: false }, 401);
  return json({ active: true, plan: payload.plan, email: payload.email, expiresAt: payload.exp });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Allow": "GET, POST, OPTIONS" } });
    if (url.pathname === "/api/payments/create-order" && request.method === "POST") return createOrder(request, env);
    if (url.pathname === "/api/payments/verify" && request.method === "POST") return verifyPayment(request, env);
    if (url.pathname === "/api/payments/access" && request.method === "GET") return checkAccess(request, env);
    if (url.pathname.startsWith("/api/")) return json({ error: "Not found." }, 404);
    return env.ASSETS.fetch(request);
  }
};
