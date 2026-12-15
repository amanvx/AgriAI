export function feedHandler(load, needsCrop = false) {
  return async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    const params = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams);
    if (req.method !== 'GET' || !/^[A-Za-z &]{2,48}$/.test(params.state || '') ||
        !/^[\p{L}\p{M} .()'-]{0,75}$/u.test(params.district || '') ||
        (needsCrop && !/^[a-z]{2,24}$/i.test(params.crop || ''))) {
      res.statusCode = 400;
      return res.end('{"available":false}');
    }
    try {
      res.end(JSON.stringify(await load(params)));
    } catch {
      res.statusCode = 503;
      res.end('{"available":false}');
    }
  };
}
