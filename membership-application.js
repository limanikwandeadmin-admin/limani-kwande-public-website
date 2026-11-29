export async function onRequestPost({ request, env }) {
  const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
  const reply = (status, body) => new Response(JSON.stringify(body), { status, headers });
  if (!env.MEMBERS_DB) return reply(503, { error: "Membership applications are not configured yet. Please contact the organisation." });
  let data; try { data = await request.json(); } catch { return reply(400, { error: "Invalid submission." }); }
  if (data.website) return reply(200, { reference: "received" }); // honeypot
  const full = String(data.full_name || "").trim(), phone = String(data.phone || "").trim();
  const community = String(data.community || "").trim(), category = String(data.category || "").trim();
  if (!full || !phone || !community || !category || data.consent !== true) return reply(400, { error: "Please complete all required fields and consent." });
  if (full.length > 120 || phone.length > 30 || String(data.email||"").length > 160) return reply(400, { error: "One or more fields are too long." });
  const allowed = ["Active Member", "Life Member", "Honorary Member"]; if (!allowed.includes(category)) return reply(400, { error: "Invalid membership category." });
  const reference = "LK-M" + Date.now().toString(36).toUpperCase();
  const interests = Array.isArray(data.interests) ? data.interests.slice(0, 10).map(x=>String(x).slice(0,80)) : [];
  try { await env.MEMBERS_DB.prepare(`INSERT INTO membership_applications (reference, full_name, date_of_birth, phone, email, community, other_community, category, fee_preference, interests_json, skills, consent, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'Pending', datetime('now'))`).bind(reference, full, String(data.date_of_birth||"").slice(0,10), phone, String(data.email||"").trim(), community, String(data.other_community||"").trim(), category, String(data.fee_preference||"Not selected"), JSON.stringify(interests), String(data.skills||"").slice(0,1500)).run(); } catch { return reply(500, { error: "We could not save your application. Please try again or contact the organisation." }); }
  return reply(201, { reference });
}
