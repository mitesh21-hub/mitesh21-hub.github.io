/*
  Optional proxy for Job Finder (job-finder.html) — a free Cloudflare Worker.
  Use it if live searches fail in the browser, or to keep the JSearch key off the computer.

  Setup (about 5 minutes, free):
  1. Sign in at https://dash.cloudflare.com → Workers & Pages → Create → Create Worker → name it "jobfinder-proxy" → Deploy.
  2. Edit code → replace everything with this file → Deploy.
  3. Settings → Variables and Secrets → add:
       RAPIDAPI_KEY   (type: Secret)  = your JSearch X-RapidAPI-Key
       ALLOWED_ORIGIN (type: Text)    = https://mitesh21-hub.github.io
                                        (leave it out if the app is opened as a file from the computer)
  4. Copy the Worker address (https://jobfinder-proxy.<you>.workers.dev) into
     Job Finder → Settings → Advanced → Proxy address, and clear the key box there.
*/
export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || '*';
    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    const reqOrigin = request.headers.get('Origin');
    if (origin !== '*' && reqOrigin && reqOrigin !== origin) return new Response('Forbidden', { status: 403, headers: cors });
    const url = new URL(request.url);
    if (url.pathname !== '/search' || request.method !== 'GET') return new Response('Not found', { status: 404, headers: cors });
    if (!env.RAPIDAPI_KEY) return new Response(JSON.stringify({ status: 'ERROR', message: 'RAPIDAPI_KEY is not set on the Worker' }), { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } });
    const upstream = await fetch('https://jsearch.p.rapidapi.com/search' + url.search, {
      headers: { 'x-rapidapi-key': env.RAPIDAPI_KEY, 'x-rapidapi-host': 'jsearch.p.rapidapi.com' },
    });
    return new Response(await upstream.text(), { status: upstream.status, headers: { ...cors, 'Content-Type': 'application/json' } });
  },
};
