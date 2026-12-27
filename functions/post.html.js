export async function onRequest(context) {
  const url = new URL(context.request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return context.next();
  }

  try {
    const indexUrl = new URL("/posts-index.json", url.origin);
    const res = await fetch(indexUrl.toString(), { cf: { cacheTtl: 300 } });
    if (res.ok) {
      const list = await res.json();
      const match = Array.isArray(list)
        ? list.find((item) => String(item.id) === String(id))
        : null;

      if (match) {
        let targetPath = "";
        if (match.staticPath) {
          const clean = String(match.staticPath).replace(/^\/+|\/+$/g, "");
          if (clean) targetPath = `/${clean}/`;
        }
        if (!targetPath && match.slug) {
          const dt = match.date ? new Date(match.date) : new Date();
          const yyyy = isNaN(dt.getTime()) ? "2026" : String(dt.getFullYear());
          const mm = isNaN(dt.getTime()) ? "12" : String(dt.getMonth() + 1).padStart(2, "0");
          targetPath = `/${yyyy}/${mm}/${match.slug}/`;
        }
        if (targetPath) {
          return Response.redirect(new URL(targetPath, url.origin).toString(), 301);
        }
      }
    }
  } catch (_) {}

  return context.next();
}
