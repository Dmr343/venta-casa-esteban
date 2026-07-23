import type { Article, Env } from "./types";
import { SEED_ARTICLES, CATEGORY_ORDER } from "./seed";
import {
  createSessionToken,
  isAuthenticated,
  sessionCookieHeader,
  clearSessionCookieHeader,
} from "./auth";
import { renderCatalog, renderLogin, renderAdmin } from "./render";

const CATALOG_KEY = "catalog";

async function getArticles(env: Env): Promise<Article[]> {
  const raw = await env.ARTICLES.get(CATALOG_KEY);
  if (!raw) {
    await env.ARTICLES.put(CATALOG_KEY, JSON.stringify(SEED_ARTICLES));
    return SEED_ARTICLES;
  }
  try {
    return JSON.parse(raw) as Article[];
  } catch {
    return SEED_ARTICLES;
  }
}

async function saveArticles(env: Env, articles: Article[]): Promise<void> {
  await env.ARTICLES.put(CATALOG_KEY, JSON.stringify(articles));
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "articulo";
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    // --- Catálogo público ---
    if (pathname === "/" && request.method === "GET") {
      const articles = await getArticles(env);
      return new Response(renderCatalog(articles), {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    // --- Fotos subidas desde el admin (almacenadas en KV) ---
    if (pathname.startsWith("/uploads/") && request.method === "GET") {
      const id = pathname.slice("/uploads/".length).replace(/\.jpg$/, "");
      const data = await env.ARTICLES.get(`img:${id}`, "arrayBuffer");
      if (!data) return new Response("Not found", { status: 404 });
      return new Response(data, {
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    // --- Login ---
    if (pathname === "/api/login" && request.method === "POST") {
      const form = await request.formData();
      const user = String(form.get("user") || "");
      const password = String(form.get("password") || "");
      if (user === env.ADMIN_USER && password === env.ADMIN_PASSWORD) {
        const token = await createSessionToken(env);
        return new Response(null, {
          status: 302,
          headers: { Location: "/admin", "Set-Cookie": sessionCookieHeader(token) },
        });
      }
      return new Response(renderLogin("Usuario o contraseña incorrectos."), {
        status: 401,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    if (pathname === "/api/logout" && request.method === "POST") {
      return new Response(null, {
        status: 200,
        headers: { "Set-Cookie": clearSessionCookieHeader() },
      });
    }

    // --- Panel admin ---
    if (pathname === "/admin" && request.method === "GET") {
      const authed = await isAuthenticated(request, env);
      if (!authed) {
        return new Response(renderLogin(), {
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }
      const articles = await getArticles(env);
      return new Response(renderAdmin(articles), {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    // --- API de artículos (requiere sesión) ---
    if (pathname === "/api/articles") {
      const authed = await isAuthenticated(request, env);
      if (!authed) return json({ error: "unauthorized" }, 401);

      if (request.method === "GET") {
        const articles = await getArticles(env);
        return json(articles);
      }

      if (request.method === "PUT") {
        const body = (await request.json()) as { items?: Partial<Article>[] };
        const updates = Array.isArray(body.items) ? body.items : [];
        const articles = await getArticles(env);
        const byId = new Map(articles.map((a) => [a.id, a]));
        for (const u of updates) {
          if (!u.id) continue;
          const existing = byId.get(u.id);
          if (!existing) continue;
          if (typeof u.nombre === "string") existing.nombre = u.nombre;
          if (typeof u.precio === "number" && Number.isFinite(u.precio)) existing.precio = u.precio;
          if ("precioAnterior" in u) {
            if (typeof u.precioAnterior === "number" && Number.isFinite(u.precioAnterior) && u.precioAnterior > 0) {
              existing.precioAnterior = u.precioAnterior;
            } else {
              delete existing.precioAnterior;
            }
          }
          if (typeof u.descripcion === "string") existing.descripcion = u.descripcion;
          if (typeof u.vendido === "boolean") existing.vendido = u.vendido;
          if (typeof u.oculto === "boolean") existing.oculto = u.oculto;
          if (
            typeof u.categoria === "string" &&
            CATEGORY_ORDER.includes(u.categoria) &&
            u.categoria !== existing.categoria
          ) {
            existing.categoria = u.categoria;
            // Se movió de área: lo mandamos al final de la nueva sección.
            const maxOrden = articles.reduce((max, a) => Math.max(max, a.orden), 0);
            existing.orden = maxOrden + 1;
          }
        }
        await saveArticles(env, articles);
        return json({ ok: true });
      }

      if (request.method === "POST") {
        const body = (await request.json()) as Partial<Article>;
        const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
        const precio = typeof body.precio === "number" ? body.precio : NaN;
        const categoria = typeof body.categoria === "string" ? body.categoria : "";
        if (!nombre || !Number.isFinite(precio) || precio < 0 || !CATEGORY_ORDER.includes(categoria)) {
          return json({ error: "invalid payload" }, 400);
        }
        const descripcion = typeof body.descripcion === "string" ? body.descripcion : "";
        const imagenes = Array.isArray(body.imagenes)
          ? body.imagenes.filter((p): p is string => typeof p === "string")
          : [];
        const vendido = body.vendido === true;
        const oculto = body.oculto === true;
        const precioAnterior =
          typeof body.precioAnterior === "number" && Number.isFinite(body.precioAnterior) && body.precioAnterior > 0
            ? body.precioAnterior
            : undefined;

        const articles = await getArticles(env);
        const maxOrden = articles.reduce((max, a) => Math.max(max, a.orden), 0);
        const baseId = slugify(nombre);
        let id = baseId;
        let n = 1;
        const existingIds = new Set(articles.map((a) => a.id));
        while (existingIds.has(id)) {
          id = `${baseId}-${++n}`;
        }

        const newArticle: Article = {
          id,
          categoria,
          nombre,
          precio,
          ...(precioAnterior !== undefined ? { precioAnterior } : {}),
          descripcion,
          imagenes,
          vendido,
          oculto,
          orden: maxOrden + 1,
        };
        articles.push(newArticle);
        await saveArticles(env, articles);
        return json(newArticle, 201);
      }
    }

    // --- Subida de fotos (requiere sesión) ---
    if (pathname === "/api/upload" && request.method === "POST") {
      const authed = await isAuthenticated(request, env);
      if (!authed) return json({ error: "unauthorized" }, 401);
      const data = await request.arrayBuffer();
      if (!data.byteLength) return json({ error: "empty body" }, 400);
      const id = crypto.randomUUID();
      await env.ARTICLES.put(`img:${id}`, data);
      return json({ path: `uploads/${id}.jpg` }, 201);
    }

    // --- Eliminar artículo (requiere sesión) ---
    if (pathname.startsWith("/api/articles/") && request.method === "DELETE") {
      const authed = await isAuthenticated(request, env);
      if (!authed) return json({ error: "unauthorized" }, 401);
      const id = decodeURIComponent(pathname.slice("/api/articles/".length));
      const articles = await getArticles(env);
      const target = articles.find((a) => a.id === id);
      if (!target) return json({ error: "not found" }, 404);
      const remaining = articles.filter((a) => a.id !== id);
      await saveArticles(env, remaining);
      for (const img of target.imagenes) {
        if (img.startsWith("uploads/")) {
          const imgId = img.slice("uploads/".length).replace(/\.jpg$/, "");
          await env.ARTICLES.delete(`img:${imgId}`);
        }
      }
      return json({ ok: true });
    }

    // --- Estáticos (fotos sembradas, decoración, favicon, etc.) ---
    return env.ASSETS.fetch(request);
  },
};
