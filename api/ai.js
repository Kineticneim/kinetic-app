export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const r = await fetch('https://groq.com', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + (process.env.GROQ_KEY || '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'),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(req.body)
    });
    const data = await r.json();
    res.status(r.status).json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
