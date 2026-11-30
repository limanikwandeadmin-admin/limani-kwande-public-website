// Cloudflare Pages Function: authenticated membership administration API.
// D1 binding: MEMBERS_DB. Supabase Auth is used only to verify existing Hub admins.
const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "vary": "Origin"
};
const allowedOrigins = new Set([
  "https://limani-kwande-organisation-hub.limanikwande-admin.workers.dev",
  "https://limani-kwande-public.pages.dev"
]);
function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const allowed = allowedOrigins.has(origin) ? origin : "https://limani-kwande-public.pages.dev";
  return {
    ...jsonHeaders,
    "access-control-allow-origin": allowed,
    "access-control-allow-methods": "GET, PATCH, OPTIONS",
    "access-control-allow-headers": "Authorization, Content-Type",
    "access-control-max-age": "86400"
  };
}
function reply(request, status, body) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(request) });
}
export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}
async function requireAdmin(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return null;

  const base = env.SUPABASE_URL.replace(/\/$/, "");
  const userResponse = await fetch(`${base}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` }
  });
  if (!userResponse.ok) return null;
  const user = await userResponse.json();
  if (!user?.id) return null;

  // The existing Hub schema grants a signed-in user permission to read their own profile.
  const profileResponse = await fetch(
    `${base}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=role`,
    { headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } }
  );
  if (!profileResponse.ok) return null;
  const profiles = await profileResponse.json();
  return profiles?.[0]?.role === "admin" ? user : null;
}
export async function onRequestGet({ request, env }) {
  if (!env.MEMBERS_DB) return reply(request, 503, { error: "The D1 membership database is not configured." });
  const admin = await requireAdmin(request, env);
  if (!admin) return reply(request, 401, { error: "Administrator sign-in required." });
  try {
    const [rows, count] = await Promise.all([
      env.MEMBERS_DB.prepare(
        `SELECT id, reference, full_name, date_of_birth, phone, email, community,
          other_community, category, fee_preference, interests_json, skills, consent,
          status, admin_notes, membership_number, created_at, reviewed_at
         FROM membership_applications ORDER BY datetime(created_at) DESC, id DESC LIMIT 500`
      ).all(),
      env.MEMBERS_DB.prepare("SELECT COUNT(*) AS total FROM membership_applications").first()
    ]);
    return reply(request, 200, { applications: rows.results || [], total: Number(count?.total || 0) });
  } catch {
    return reply(request, 500, { error: "Could not retrieve membership applications. Check the D1 table schema." });
  }
}
export async function onRequestPatch({ request, env }) {
  if (!env.MEMBERS_DB) return reply(request, 503, { error: "The D1 membership database is not configured." });
  const admin = await requireAdmin(request, env);
  if (!admin) return reply(request, 401, { error: "Administrator sign-in required." });
  let data;
  try { data = await request.json(); } catch { return reply(request, 400, { error: "Invalid update." }); }
  const id = Number(data.id);
  const status = data.status == null ? null : String(data.status);
  const notes = data.admin_notes == null ? null : String(data.admin_notes).slice(0, 2000);
  if (!Number.isInteger(id) || id < 1) return reply(request, 400, { error: "A valid application ID is required." });
  if (status !== null && !["Pending", "Approved", "Rejected"].includes(status)) {
    return reply(request, 400, { error: "Invalid application status." });
  }
  try {
    const current = await env.MEMBERS_DB.prepare(
      "SELECT id, membership_number FROM membership_applications WHERE id = ?"
    ).bind(id).first();
    if (!current) return reply(request, 404, { error: "Application not found." });
    const nextStatus = status || "Pending";
    let memberNumber = current.membership_number;
    if (status === "Approved" && !memberNumber) {
      const year = new Date().getUTCFullYear();
      memberNumber = `LK-${year}-${String(id).padStart(5, "0")}`;
    }
    if (status !== null && notes !== null) {
      await env.MEMBERS_DB.prepare(
        "UPDATE membership_applications SET status = ?, admin_notes = ?, membership_number = ?, reviewed_at = datetime('now') WHERE id = ?"
      ).bind(nextStatus, notes, memberNumber, id).run();
    } else if (status !== null) {
      await env.MEMBERS_DB.prepare(
        "UPDATE membership_applications SET status = ?, membership_number = ?, reviewed_at = datetime('now') WHERE id = ?"
      ).bind(nextStatus, memberNumber, id).run();
    } else {
      await env.MEMBERS_DB.prepare(
        "UPDATE membership_applications SET admin_notes = ? WHERE id = ?"
      ).bind(notes, id).run();
    }
    return reply(request, 200, { success: true, membership_number: memberNumber });
  } catch {
    return reply(request, 500, { error: "The application could not be updated." });
  }
}
