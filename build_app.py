"""
Empaquetador 100 % offline para el Simulador 3D del Teatre del Coro (Sentmenat).
Combina Three.js + OrbitControls + estilos + módulos fuente en un único archivo
HTML autocontenido listo para doble clic o envío por WhatsApp:
  - Teatre_del_Coro_3D.html
  - dist/index.html (copia lista para subir gratis a Netlify Drop / GitHub Pages)
"""

from pathlib import Path

ROOT = Path(r"C:\Users\Usuario\.gemini\antigravity\scratch\teatre-del-coro-3d")
OUT_SINGLE = ROOT / "Teatre_del_Coro_3D.html"
OUT_INDEX = ROOT / "index.html"
OUT_DIST = ROOT / "dist" / "index.html"


def read_text(rel: str) -> str:
    p = ROOT / rel
    if not p.exists():
        raise FileNotFoundError(f"Falta archivo requerido: {p}")
    return p.read_text(encoding="utf-8")


def build() -> None:
    css = read_text("src/styles.css")
    js_files = [
        "vendor/three.min.js",
        "vendor/OrbitControls.js",
        "src/data/i18n.js",
        "src/data/housePlot.js",
        "src/data/historyStore.js",
        "src/engine/stage3d.js",
        "src/engine/propsEngine.js",
        "src/engine/lightingEngine.js",
        "src/export/plot2d.js",
        "src/ui/app.js",
    ]

    scripts_html = []
    for rel in js_files:
        content = read_text(rel).replace("</script>", "<\\/script>")
        scripts_html.append(f"<!-- {rel} -->\n<script>\n{content}\n</script>")

    html = f"""<!DOCTYPE html>
<html lang="ca">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"/>
  <title>Teatre del Coro (Sentmenat) — Simulador 3D d'Il·luminació</title>
  <style>
{css}
  </style>
</head>
<body>
  <div id="app"></div>
{chr(10).join(scripts_html)}
</body>
</html>
"""

    OUT_SINGLE.write_text(html, encoding="utf-8")
    OUT_INDEX.write_text(html, encoding="utf-8")
    OUT_DIST.parent.mkdir(parents=True, exist_ok=True)
    OUT_DIST.write_text(html, encoding="utf-8")
    size_kb = OUT_SINGLE.stat().st_size / 1024
    print(f"[OK] Compilado: {OUT_SINGLE.name} ({size_kb:.1f} KB)")
    print(f"[OK] Raíz Vercel: {OUT_INDEX} ({size_kb:.1f} KB)")
    print(f"[OK] Copia dist: {OUT_DIST} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    build()
