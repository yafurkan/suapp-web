/**
 * Site etkinliği: ana sayfadaki hediye kutusu.
 *
 * Ayar yönetim panelinden yazılır (suu-gift-panel işçisi, `site_event` tablosu).
 * Burası yalnız okur: kutu şu an görünsün mü, kime, ne sıklıkta. Herkese açık
 * cevapta kalan kod sayısı ve günlük sınır YOKTUR. Tablo yoksa ya da ayar
 * bozuksa kutu görünmez, kod dağıtımı eskisi gibi sürer.
 */
const TR = 3 * 3_600_000;               // Türkiye saati, yaz saati yok
const KEEP = 30_000;                    // ayar bellekte bu kadar tutulur (ms)
const KINDS = new Set(["seen", "open", "go"]);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const LANG = /^(tr|en|ar|ru|de|it|uk|fr|es)$/;

const one = (v, list, def) => (list.includes(v) ? v : def);
const int = (v, min, max, def) => (Number.isInteger(v) && v >= min && v <= max ? v : def);

/** Kayıttaki metin → güvenli ayar. Tanınmayan her değer zararsız varsayılana döner. */
export function parseEvent(text) {
  let v; try { v = JSON.parse(text); } catch { return null; }
  if (!v || typeof v !== "object") return null;
  return {
    on: v.on === true,
    start: DATE.test(v.start) ? v.start : "",
    end: DATE.test(v.end) ? v.end : "",
    where: one(v.where, ["all", "phone", "desktop"], "all"),
    langs: Array.isArray(v.langs) ? v.langs.filter((l) => LANG.test(l)) : [],
    share: int(v.share, 1, 100, 100),
    every: one(v.every, ["always", "daily", "weekly", "once"], "daily"),
    delay: int(v.delay, 0, 60, 3),
    limit: int(v.limit, 0, 100_000, 0),
    look: one(v.look, ["classic", "newyear", "heart"], "classic"),
    round: int(v.round, 1, 1e9, 1),
  };
}

export const dayTr = (now) => new Date(now + TR).toISOString().slice(0, 10);

/** Etkinlik bugün (Türkiye günü) sürüyor mu? Başlangıç ve bitiş günü dahil. */
export function running(e, now) {
  if (!e || !e.on) return false;
  const d = dayTr(now);
  return (!e.start || d >= e.start) && (!e.end || d <= e.end);
}

export async function readEvent(db) {
  try {
    const row = await db.prepare("SELECT value FROM site_event WHERE id = 1").first();
    return row ? parseEvent(row.value) : null;
  } catch (err) {
    console.error("event read failed", err && err.message);
    return null;
  }
}

/** Etkinlik sürerken günlük sınır doldu mu? İş birliği sayfaları sınıra girmez. */
export async function dayFull(db, e, now) {
  if (!running(e, now) || !e.limit) return false;
  const from = new Date(Date.parse(`${dayTr(now)}T00:00:00Z`) - TR).toISOString();
  const n = await db.prepare("SELECT COUNT(*) AS n FROM claims WHERE partner IS NULL AND created_at >= ?")
    .bind(from).first("n");
  return n >= e.limit;
}

let cached = null;
/** Ana sayfanın sorduğu cevap. */
export async function publicEvent(db, now) {
  if (cached && now - cached.at < KEEP && now >= cached.at) return cached.body;
  const e = await readEvent(db);
  let body = { ok: true, on: false };
  if (running(e, now) && !await dayFull(db, e, now)) {
    const has = async (p) => !!await db.prepare(
      "SELECT 1 AS x FROM codes WHERE platform = ? AND status = 'free' LIMIT 1").bind(p).first();
    const [ios, android] = await Promise.all([has("ios"), has("android")]);
    if (ios || android) {
      const { where, langs, share, every, delay, look, round } = e;
      body = { ok: true, on: true, where, langs, share, every, delay, look, round, ios, android };
    }
  }
  cached = { at: now, body };
  return body;
}

export async function bump(db, kind, now) {
  await db.prepare(
    `INSERT INTO event_stats (day, kind, n) VALUES (?, ?, 1)
     ON CONFLICT(day, kind) DO UPDATE SET n = n + 1`,
  ).bind(dayTr(now), kind).run();
}

/** Aynı adres aynı sayacı saatte en çok 20 kez artırır. Adres yalnız bellekte durur, hiçbir yere yazılmaz. */
let seen = new Map(); let since = 0;
function mayCount(ip, kind, now) {
  if (now - since > 3_600_000 || seen.size > 5000) { seen = new Map(); since = now; }
  const key = `${kind}|${ip}`; const n = (seen.get(key) || 0) + 1; seen.set(key, n);
  return n <= 20;
}

/** Kutu göründü / açıldı / hediye sayfasına gidildi. Kişiye ait bilgi tutulmaz. */
export async function countHit(request, db, now) {
  const text = (await request.text()).slice(0, 100);
  let k; try { k = JSON.parse(text).k; } catch { return false; }
  if (!KINDS.has(k) || !mayCount(request.headers.get("CF-Connecting-IP") || "", k, now)) return false;
  await bump(db, k, now);
  return true;
}
