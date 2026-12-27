export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const idParam = url.searchParams.get('id');

  // Agar ?id= nahi hai to normal post.html serve karein
  if (!idParam) {
    return env.ASSETS ? env.ASSETS.fetch(request) : fetch(request);
  }

  try {
    const indexUrl = new URL('/posts-index.json', url.origin);
    const res = await fetch(indexUrl.toString(), {
      cf: { cacheTtl: 300, cacheEverything: true }
    });

    if (res.ok) {
      const items = await res.json();
      const post = Array.isArray(items)
        ? items.find(p => String(p.id) === String(idParam) && p.status !== 'draft')
        : null;

      if (post) {
        let targetPath = '';
        if (post.staticPath) {
          const clean = String(post.staticPath).replace(/^\/+|\/+$/g, '');
          if (clean) targetPath = `/${clean}/`;
        } else if (post.slug) {
          const dt = post.date ? new Date(post.date) : new Date();
          const yyyy = isNaN(dt.getTime()) ? '2026' : dt.getFullYear();
          const mm = isNaN(dt.getTime()) ? '12' : String(dt.getMonth() + 1).padStart(2, '0');
          targetPath = `/${yyyy}/${mm}/${post.slug}/`;
        }

        if (targetPath) {
          const targetUrl = new URL(targetPath, url.origin).toString();
          return Response.redirect(targetUrl, 301);
        }
      }
    }
  } catch (_) {}

  // Fallback: agar index mein nahi mila to normal post.html
  return env.ASSETS ? env.ASSETS.fetch(request) : fetch(request);
}
