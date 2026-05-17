import { kv } from "@vercel/kv";

export async function getKeys() {
  const order = await kv.get("keys_order");
  const keys = await kv.hgetall("keys") || {};

  const allKeys = Object.values(keys).map((v) =>
    typeof v === "string" ? JSON.parse(v) : v
  );

  if (!order || !Array.isArray(order) || order.length === 0) {
    return allKeys;
  }

  const sorted = order
    .map((id) => allKeys.find((k) => k.id === id))
    .filter(Boolean);

  // keys die nicht in order sind hinten anhängen
  const inOrder = new Set(order);
  const rest = allKeys.filter((k) => !inOrder.has(k.id));
  return [...sorted, ...rest];
}

export async function addKey(name, key, price) {
  const id = `key_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const entry = { id, name, key, price: parseFloat(price), sold: false, createdAt: Date.now() };
  await kv.hset("keys", { [id]: JSON.stringify(entry) });

  // zur order hinzufügen
  const order = (await kv.get("keys_order")) || [];
  await kv.set("keys_order", [...order, id]);

  return entry;
}

export async function markSold(id) {
  const raw = await kv.hget("keys", id);
  if (!raw) return null;
  const entry = typeof raw === "string" ? JSON.parse(raw) : raw;
  entry.sold = true;
  await kv.hset("keys", { [id]: JSON.stringify(entry) });
  return entry;
}

export async function deleteKey(id) {
  await kv.hdel("keys", id);
  const order = (await kv.get("keys_order")) || [];
  await kv.set("keys_order", order.filter((o) => o !== id));
}

export async function shuffleOrder() {
  const keys = await kv.hgetall("keys") || {};
  const ids = Object.keys(keys).filter((id) => {
    const v = keys[id];
    const entry = typeof v === "string" ? JSON.parse(v) : v;
    return !entry.sold;
  });

  // fisher-yates shuffle
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }

  await kv.set("keys_order", ids);
  return ids;
}
