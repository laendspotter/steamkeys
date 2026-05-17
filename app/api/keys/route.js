import { addKey, getKeys, markSold, deleteKey } from "../../../lib/kv";

export default async function handler(req, res) {
  if (req.method === "GET") {
    const keys = await getKeys();
    return res.status(200).json(keys);
  }

  if (req.method === "POST") {
    const { name, key, price } = req.body;
    if (!name || !key || !price) return res.status(400).json({ error: "name, key, price required" });
    const entry = await addKey(name, key, price);
    return res.status(201).json(entry);
  }

  if (req.method === "PATCH") {
    const { id } = req.body;
    if (!id) return res.status(400).json({ error: "id required" });
    const entry = await markSold(id);
    return res.status(200).json(entry);
  }

  if (req.method === "DELETE") {
    const { id } = req.body;
    if (!id) return res.status(400).json({ error: "id required" });
    await deleteKey(id);
    return res.status(200).json({ ok: true });
  }

  res.status(405).end();
}
