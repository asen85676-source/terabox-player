export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const targetUrl = url.searchParams.get("url");

  if (!targetUrl) {
    return new Response("Missing 'url' parameter", { status: 400 });
  }

  // ब्राउज़र जैसा हेडर तैयार करें ताकि TeraBox ब्लॉक न करे
  const headers = new Headers();
  headers.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36");
  headers.set("Referer", "https://terabox.com");
  
  // अगर आपने Cloudflare में NDUS_COOKIE सेव की है, तो वह यहाँ जुड़ जाएगी
  if (env.NDUS_COOKIE) {
    headers.set("Cookie", `ndus=${env.NDUS_COOKIE}`);
  }

  // वीडियो को आगे-पीछे (Seek) करने के लिए Range हेडर पास करें
  if (request.headers.has("Range")) {
    headers.set("Range", request.headers.get("Range"));
  }

  const response = await fetch(targetUrl, { headers });

  // CORS हेडर्स जोड़ें ताकि आपके प्लेयर में वीडियो चल सके
  const newHeaders = new Headers(response.headers);
  newHeaders.set("Access-Control-Allow-Origin", "*");
  newHeaders.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  });
}
