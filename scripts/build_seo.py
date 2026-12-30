#!/usr/bin/env python3
"""
Generador automático SEO para PresuFlash (sin dependencias externas).
Lee data/oficios.json y genera:
- oficios/<slug>.html  (una página optimizada por rubro)
- oficios/index.html   (directorio de rubros)
- sitemap.xml          (si SITE_URL está definido)
- robots.txt
"""
from __future__ import annotations

import datetime as dt
import html
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "oficios.json"
OUT_DIR = ROOT / "oficios"


def page_shell(title: str, description: str, body: str, canonical: str = "") -> str:
    canonical_tag = f'\n  <link rel="canonical" href="{html.escape(canonical)}">' if canonical else ""
    return f"""<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(title)}</title>
  <meta name="description" content="{html.escape(description)}">
  <meta name="theme-color" content="#090d16">
  <meta name="robots" content="index, follow">{canonical_tag}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="icon" type="image/svg+xml" href="../icon.svg">
  <link rel="stylesheet" href="../styles.css">
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="../">
        <div class="brand-logo-wrap"><img src="../icon.svg" alt="" width="30" height="30"></div>
        <div>
          <span class="brand-name">PresuFlash</span>
          <span class="brand-sub">Estudio de presupuestos · Offline</span>
        </div>
      </a>
      <div class="topbar-actions">
        <a class="btn btn-cta-nav" href="../">Abrir generador</a>
      </div>
    </div>
  </header>
  <main class="container">
{body}
  </main>
  <footer class="site-footer">
    <p>PresuFlash — Generador gratuito de presupuestos, recibos y notas de pedido.</p>
    <div class="footer-links">
      <a href="../">Inicio</a>
      <a href="./">Todos los rubros</a>
    </div>
  </footer>
</body>
</html>
"""


def main() -> None:
    site_url = os.environ.get("SITE_URL", "").strip().rstrip("/")
    today = dt.date.today().isoformat()
    oficios = json.loads(DATA_PATH.read_text(encoding="utf-8"))

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sitemap_urls: list[str] = []

    if site_url:
        sitemap_urls.append(f"{site_url}/")
        sitemap_urls.append(f"{site_url}/oficios/")

    cards_html: list[str] = []
    for item in oficios:
        slug = item["slug"]
        nombre = item["nombre"]
        titulo = item["titulo"]
        descripcion = item["descripcion"]
        tip = item["tip"]
        ejemplos_li = "\n".join(f"        <li>{html.escape(ej)}</li>" for ej in item["ejemplos"])

        other_links = "\n".join(
            f'      <a class="btn btn-outline btn-sm" href="{html.escape(o["slug"])}.html">{html.escape(o["nombre"])}</a>'
            for o in oficios
            if o["slug"] != slug
        )

        body = f"""    <article class="card" style="max-width:780px;margin:0 auto 20px;">
      <p class="pv-label" style="margin-bottom:6px;">Plantilla gratuita · {html.escape(nombre)}</p>
      <h1 style="margin:0 0 10px;font-size:1.6rem;">{html.escape(titulo)}</h1>
      <p style="color:var(--muted);margin:0 0 16px;">{html.escape(descripcion)}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px;">
        <a class="btn btn-primary" href="../?oficio={html.escape(slug)}">Usar ejemplo de {html.escape(nombre)}</a>
        <a class="btn btn-outline" href="../">Empezar desde cero</a>
      </div>
      <div style="background:var(--brand-soft);border-left:3px solid var(--brand);padding:12px 14px;border-radius:8px;margin-bottom:18px;">
        <strong>Consejo práctico:</strong> {html.escape(tip)}
      </div>
      <h2 style="font-size:1.05rem;margin:0 0 8px;">Ítems precargados en este modelo</h2>
      <ul style="margin:0 0 16px;padding-left:20px;color:var(--muted);">
{ejemplos_li}
      </ul>
      <p style="font-size:0.86rem;color:var(--muted);margin:0;">Podés editar todos los precios, agregar tu logo, tu Alias/CVU de Mercado Pago, guardar el PDF o enviarlo directo por WhatsApp. Funciona sin internet.</p>
    </article>
    <section class="card" style="max-width:780px;margin:0 auto;">
      <h2 style="font-size:1rem;margin:0 0 10px;">Otros rubros disponibles</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
{other_links}
      </div>
    </section>"""

        canonical = f"{site_url}/oficios/{slug}.html" if site_url else ""
        (OUT_DIR / f"{slug}.html").write_text(
            page_shell(f"{titulo} | PresuFlash", descripcion, body, canonical),
            encoding="utf-8",
        )
        if canonical:
            sitemap_urls.append(canonical)

        cards_html.append(
            f"""      <a class="card" href="{html.escape(slug)}.html" style="text-decoration:none;color:inherit;display:block;">
        <strong style="display:block;font-size:1.05rem;color:var(--brand-dark);margin-bottom:4px;">{html.escape(nombre)}</strong>
        <span style="font-size:0.86rem;color:var(--muted);">{html.escape(descripcion)}</span>
      </a>"""
        )

    index_body = f"""    <section style="margin-bottom:18px;">
      <h1 style="margin:0 0 6px;font-size:1.6rem;">Modelos de presupuestos por rubro</h1>
      <p style="margin:0;color:var(--muted);">Elegí tu oficio para abrir PresuFlash con ítems y notas de ejemplo listas para editar gratis.</p>
    </section>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;">
{chr(10).join(cards_html)}
    </div>"""

    index_canonical = f"{site_url}/oficios/" if site_url else ""
    (OUT_DIR / "index.html").write_text(
        page_shell(
            "Modelos de presupuestos por rubro gratis | PresuFlash",
            "Plantillas gratuitas de presupuestos para electricista, plomero, gasista, albañil, pintor, mecánico, herrero, repostería y más.",
            index_body,
            index_canonical,
        ),
        encoding="utf-8",
    )

    if sitemap_urls:
        entries = "\n".join(
            f"  <url><loc>{html.escape(u)}</loc><lastmod>{today}</lastmod><changefreq>weekly</changefreq></url>"
            for u in sitemap_urls
        )
        sitemap = (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            f"{entries}\n"
            "</urlset>\n"
        )
        (ROOT / "sitemap.xml").write_text(sitemap, encoding="utf-8")

    robots_lines = ["User-agent: *", "Allow: /"]
    if site_url:
        robots_lines.append(f"Sitemap: {site_url}/sitemap.xml")
    (ROOT / "robots.txt").write_text("\n".join(robots_lines) + "\n", encoding="utf-8")

    print(f"OK: {len(oficios)} páginas de rubros generadas en {OUT_DIR}")
    if site_url:
        print(f"OK: sitemap.xml generado para {site_url}")
    else:
        print("INFO: SITE_URL vacío; sitemap.xml se generará cuando configures la variable SITE_URL en GitHub.")


if __name__ == "__main__":
    main()
