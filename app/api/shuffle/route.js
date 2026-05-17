import { shuffleOrder } from "../../../lib/kv";

export default async function handler(req, res) {
  // vercel cron schickt GET
  if (req.method !== "GET") return res.status(405).end();

  // nur vercel cron oder manuell mit secret
  const auth = req.headers.authorization;
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "unauthorized" });
  }

  const ids = await shuffleOrder();
  return res.status(200).json({ shuffled: ids.length });
}
