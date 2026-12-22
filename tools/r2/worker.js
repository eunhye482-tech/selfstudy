// R2에 있는 음성/자료 파일을 내보내는 Worker. backup/ 폴더는 공개하지 않습니다.
const PUBLIC = /^(grade[123]\/media\/audio\/|media\/pronunciation\/|class\/audio\/|4\/audio\/)/;
const CORS = { 'Access-Control-Allow-Origin': '*' };

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CORS, 'Access-Control-Allow-Methods': 'GET, HEAD', 'Access-Control-Allow-Headers': 'Range' } });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    let key;
    try { key = decodeURIComponent(new URL(request.url).pathname.slice(1)); } catch { return new Response('Bad request', { status: 400 }); }
    if (!PUBLIC.test(key)) return new Response('Not found', { status: 404, headers: CORS });

    const head = await env.BUCKET.head(key);
    if (!head) return new Response('Not found', { status: 404, headers: CORS });
    const headers = new Headers(CORS);
    head.writeHttpMetadata(headers);
    headers.set('ETag', head.httpEtag);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Cache-Control', 'public, max-age=86400');
    if (request.headers.get('If-None-Match') === head.httpEtag) return new Response(null, { status: 304, headers });

    // 오디오 탐색(10초 앞뒤 이동)과 아이폰 재생에는 부분 요청(206)이 필요합니다.
    let status = 200, start = 0, length = head.size;
    const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
    if (m && (m[1] || m[2])) {
      start = m[1] ? Number(m[1]) : Math.max(head.size - Number(m[2]), 0);
      const end = m[1] && m[2] ? Math.min(Number(m[2]), head.size - 1) : head.size - 1;
      if (start > end) return new Response(null, { status: 416, headers: { ...CORS, 'Content-Range': `bytes */${head.size}` } });
      length = end - start + 1;
      status = 206;
      headers.set('Content-Range', `bytes ${start}-${end}/${head.size}`);
    }
    headers.set('Content-Length', String(length));
    if (request.method === 'HEAD') return new Response(null, { status, headers });
    const object = await env.BUCKET.get(key, status === 206 ? { range: { offset: start, length } } : undefined);
    return new Response(object.body, { status, headers });
  },
};
