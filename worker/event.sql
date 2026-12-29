-- Ana sayfadaki hediye kutusu (site etkinliği). Tekrar çalıştırmak zararsızdır.
-- Kurulum: npx wrangler d1 execute suu-gift-codes --remote --file=./event.sql

-- Tek satır: panelden yazılan ayar (JSON).
CREATE TABLE IF NOT EXISTS site_event (
  id         INTEGER PRIMARY KEY CHECK (id = 1),
  value      TEXT    NOT NULL,
  updated_at TEXT    NOT NULL
);

-- Günlük sayılar (Türkiye günü). kind: seen | open | go | taken. Kişiye ait bilgi yok.
CREATE TABLE IF NOT EXISTS event_stats (
  day  TEXT    NOT NULL,
  kind TEXT    NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, kind)
);
