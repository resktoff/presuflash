# PresuFlash — App Web Gratis + Automatización GitHub Pages

Generador **100% gratis, liviano y offline** de **Presupuestos, Recibos de Pago y Notas de Pedido** para celulares Android y PC, pensado para oficios, comercios y emprendedores de Argentina y Latinoamérica.

- **Costo de hosting:** `$0` (GitHub Pages).
- **Costo de automatización:** `$0` (GitHub Actions genera automáticamente páginas por rubro, `sitemap.xml` y `robots.txt`).
- **Consumo de datos:** mínimo (sin librerías externas pesadas; funciona offline como app instalable PWA).
- **Sin servidor ni base de datos:** todos los datos del usuario quedan guardados únicamente en su propio dispositivo (`localStorage`).

---

## Cómo probarlo hoy mismo en tu PC (sin instalar nada)

Abrí la carpeta del proyecto y hacé doble clic en **`index.html`**.  
*(Para probar la instalación como app offline/PWA, servilo desde GitHub Pages o un servidor local.)*

---

## Cómo subirlo a GitHub y dejarlo andando gratis en 5 minutos

1. Creá una cuenta gratuita en [github.com](https://github.com) (si todavía no tenés).
2. Creá un repositorio **público** nuevo llamado `presuflash` (sin marcar "Add a README").
3. Subí todos los archivos de esta carpeta (con la opción **"uploading an existing file"** en la web de GitHub o con Git si ya lo usás).
   - **Importante:** asegurate de incluir la carpeta oculta `.github/workflows/deploy.yml` para que se active la automatización.
4. En tu repo, entrá a **Settings → Pages → Build and deployment → Source** y elegí **`GitHub Actions`**.
5. Entrá a la pestaña **Actions**, esperá 1 minuto a que termine en verde y ¡listo! Tu web va a quedar online en:
   `https://TU_USUARIO.github.io/presuflash/`

A partir de ahí, cada vez que subas un cambio —y automáticamente **todos los lunes**— GitHub Actions regenera:
- `oficios/<rubro>.html` (una página SEO por cada rubro en `data/oficios.json`)
- `oficios/index.html` (directorio de rubros)
- `sitemap.xml` y `robots.txt`

---

## Cómo conectar tus links de cobro (sin hablar con nadie)

Abrí únicamente el archivo **`config.js`** y completá lo que quieras (si dejás algo vacío, el botón no aparece):

- **`siteUrl`**: tu URL de GitHub Pages (ej: `"https://tuusuario.github.io/presuflash"`).
- **`proUrl`**: link de **Hotmart / Gumroad** a un producto digital descargable de entrega automática (ej: un pack de plantillas editables de presupuesto, control de caja o contratos simples).
- **`supportUrl`**: link de **Cafecito / Mercado Pago** para recibir apoyo voluntario.
- **`showBrandFooter`**: si queda en `true`, cada PDF incluye la firma sutil *"Hecho gratis con PresuFlash"* (para difusión orgánica; el usuario puede ocultarla si quiere).

---

## Cómo sumar más rubros automáticamente

Editá `data/oficios.json` agregando un objeto nuevo con `slug`, `nombre`, `titulo`, `descripcion`, `tip` y `ejemplos` (y si querés ítems precargados en el generador, agregá el mismo `slug` en `PRESET_KEY_MAP` dentro de `app.js`).  
Al guardar el cambio en GitHub, **GitHub Actions crea la página nueva y actualiza el sitemap solo**.

---

## Recordatorio honesto

Tener la web y la automatización funcionando en la nube es el primer paso real, pero **no genera dinero solo de un día para otro**. Para conseguir las primeras visitas gratis:
- Subí tu `sitemap.xml` en **Google Search Console** (gratis).
- Compartí un video corto (15 segundos) o capturas mostrando cómo hacés un presupuesto prolijo en 30 segundos en grupos de oficios, ferias o emprendedores.
- Cada PDF que alguien mande lleva tu firma sutil (*"Hecho con PresuFlash"*) y trae nuevos usuarios de forma orgánica.
