export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const match = url.pathname.match(/^\/api\/sheets(?:\/([a-zA-Z0-9_-]+))?$/);
    if (!match) {
      return json({ error: 'Not found' }, 404, cors);
    }

    const id = match[1];

    if (request.method === 'POST' && !id) {
      const data = await request.json();
      const newId = generateId();
      await env.QADA_KV.put(newId, JSON.stringify(data));
      return json({ id: newId }, 201, cors);
    }

    if (request.method === 'GET' && id) {
      const data = await env.QADA_KV.get(id);
      if (!data) return json({ error: 'Not found' }, 404, cors);
      return new Response(data, { status: 200, headers: { ...cors, 'Content-Type': 'application/json' } });
    }

    if (request.method === 'PUT' && id) {
      const existing = await env.QADA_KV.get(id);
      if (!existing) return json({ error: 'Not found' }, 404, cors);
      const data = await request.json();
      await env.QADA_KV.put(id, JSON.stringify(data));
      return json({ ok: true }, 200, cors);
    }

    return json({ error: 'Method not allowed' }, 405, cors);
  },
};

interface Env {
  QADA_KV: KVNamespace;
}

function json(body: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

function generateId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = '';
  const arr = new Uint8Array(12);
  crypto.getRandomValues(arr);
  for (const byte of arr) {
    id += chars[byte % chars.length];
  }
  return id;
}
