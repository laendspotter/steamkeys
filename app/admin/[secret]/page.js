"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

export default function AdminPage() {
  const params = useParams();
  const secret = params.secret;
  const envSecret = process.env.NEXT_PUBLIC_ADMIN_SECRET;

  const [keys, setKeys] = useState([]);
  const [form, setForm] = useState({ name: "", key: "", price: "" });
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showKeys, setShowKeys] = useState({});

  if (secret !== envSecret) {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#0a0a0a", color: "#ff4444", fontFamily: "monospace", fontSize: "1.5rem" }}>
        404 — nicht gefunden
      </div>
    );
  }

  useEffect(() => {
    fetchKeys();
  }, []);

  async function fetchKeys() {
    setLoading(true);
    const res = await fetch("/api/keys");
    const data = await res.json();
    setKeys(data);
    setLoading(false);
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!form.name || !form.key || !form.price) return;
    setAdding(true);
    await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ name: "", key: "", price: "" });
    await fetchKeys();
    setAdding(false);
  }

  async function handleSold(id) {
    await fetch("/api/keys", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await fetchKeys();
  }

  async function handleDelete(id) {
    await fetch("/api/keys", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await fetchKeys();
  }

  async function handleShuffle() {
    await fetch("/api/shuffle", {
      headers: { Authorization: `Bearer ${process.env.NEXT_PUBLIC_CRON_SECRET}` },
    });
    await fetchKeys();
  }

  const available = keys.filter((k) => !k.sold);
  const sold = keys.filter((k) => k.sold);

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d0d", color: "#e8e8e8", fontFamily: "'Courier New', monospace", padding: "2rem" }}>
      <style>{`
        * { box-sizing: border-box; }
        input { background: #1a1a1a; border: 1px solid #333; color: #e8e8e8; padding: 0.6rem 0.8rem; border-radius: 6px; font-family: inherit; font-size: 0.9rem; outline: none; }
        input:focus { border-color: #1db954; }
        button { cursor: pointer; border: none; border-radius: 6px; font-family: inherit; font-size: 0.85rem; padding: 0.6rem 1rem; transition: all 0.15s; }
        .btn-green { background: #1db954; color: #000; font-weight: 700; }
        .btn-green:hover { background: #1ed760; }
        .btn-red { background: #ff3333; color: #fff; }
        .btn-red:hover { background: #ff5555; }
        .btn-gray { background: #2a2a2a; color: #aaa; border: 1px solid #333; }
        .btn-gray:hover { background: #333; color: #fff; }
        .key-card { background: #141414; border: 1px solid #222; border-radius: 10px; padding: 1rem 1.2rem; margin-bottom: 0.8rem; display: flex; align-items: center; gap: 1rem; }
        .key-card.sold { opacity: 0.45; border-color: #1a1a1a; }
        .badge { padding: 0.2rem 0.6rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; }
        .badge-available { background: #1db95422; color: #1db954; border: 1px solid #1db95444; }
        .badge-sold { background: #ff333322; color: #ff4444; border: 1px solid #ff333344; }
        .price { color: #1db954; font-weight: 700; font-size: 1rem; min-width: 60px; }
        .key-val { color: #888; font-size: 0.8rem; font-family: monospace; background: #0a0a0a; padding: 0.3rem 0.6rem; border-radius: 4px; cursor: pointer; }
        .key-val:hover { color: #ccc; }
        h1 { font-size: 1.6rem; margin: 0 0 0.3rem; color: #fff; letter-spacing: -0.5px; }
        h2 { font-size: 1rem; color: #666; font-weight: 400; margin: 1.8rem 0 0.8rem; text-transform: uppercase; letter-spacing: 2px; font-size: 0.75rem; }
        .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 2rem; }
        .form-row { display: flex; gap: 0.7rem; flex-wrap: wrap; margin-bottom: 2rem; }
        .form-row input { flex: 1; min-width: 140px; }
        .stats { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
        .stat { background: #141414; border: 1px solid #222; border-radius: 8px; padding: 0.8rem 1.2rem; }
        .stat-num { font-size: 1.5rem; font-weight: 700; color: #1db954; }
        .stat-label { font-size: 0.7rem; color: #555; text-transform: uppercase; letter-spacing: 1px; }
        .name { font-weight: 600; flex: 1; color: #ddd; }
        .actions { display: flex; gap: 0.5rem; margin-left: auto; }
      `}</style>

      <div className="header">
        <div>
          <h1>🎮 steam key vault</h1>
          <div style={{ color: "#444", fontSize: "0.75rem" }}>jeden tag 3:00 uhr neue reihenfolge</div>
        </div>
        <button className="btn-gray" onClick={handleShuffle}>🔀 jetzt mischen</button>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat-num">{available.length}</div>
          <div className="stat-label">verfügbar</div>
        </div>
        <div className="stat">
          <div className="stat-num">{sold.length}</div>
          <div className="stat-label">verkauft</div>
        </div>
        <div className="stat">
          <div className="stat-num">€{available.reduce((s, k) => s + k.price, 0).toFixed(2)}</div>
          <div className="stat-label">im bestand</div>
        </div>
      </div>

      <div className="form-row">
        <input
          placeholder="spielname"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="XXXXX-XXXXX-XXXXX"
          value={form.key}
          onChange={(e) => setForm({ ...form, key: e.target.value })}
          style={{ minWidth: "200px" }}
        />
        <input
          placeholder="preis (€)"
          type="number"
          step="0.01"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          style={{ maxWidth: "110px" }}
        />
        <button className="btn-green" onClick={handleAdd} disabled={adding}>
          {adding ? "..." : "+ hinzufügen"}
        </button>
      </div>

      {loading ? (
        <div style={{ color: "#444", textAlign: "center", padding: "3rem" }}>laden...</div>
      ) : (
        <>
          <h2>verfügbar ({available.length})</h2>
          {available.length === 0 && <div style={{ color: "#444", fontSize: "0.85rem" }}>keine keys vorhanden</div>}
          {available.map((k) => (
            <div key={k.id} className="key-card">
              <span className="badge badge-available">verfügbar</span>
              <span className="name">{k.name}</span>
              <span className="price">€{k.price.toFixed(2)}</span>
              <span
                className="key-val"
                onClick={() => setShowKeys({ ...showKeys, [k.id]: !showKeys[k.id] })}
                title="klick zum anzeigen"
              >
                {showKeys[k.id] ? k.key : "••••••••••••••••"}
              </span>
              <div className="actions">
                <button className="btn-gray" onClick={() => { navigator.clipboard.writeText(k.key); }}>📋</button>
                <button className="btn-green" onClick={() => handleSold(k.id)}>verkauft</button>
                <button className="btn-red" onClick={() => handleDelete(k.id)}>🗑</button>
              </div>
            </div>
          ))}

          <h2>verkauft ({sold.length})</h2>
          {sold.map((k) => (
            <div key={k.id} className="key-card sold">
              <span className="badge badge-sold">verkauft</span>
              <span className="name">{k.name}</span>
              <span className="price" style={{ color: "#555" }}>€{k.price.toFixed(2)}</span>
              <span className="key-val">{k.key}</span>
              <div className="actions">
                <button className="btn-red" onClick={() => handleDelete(k.id)}>🗑</button>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
