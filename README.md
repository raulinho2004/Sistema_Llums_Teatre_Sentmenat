# Sistema d'Il·luminació 3D — Teatre del Coro (Sentmenat)

Simulador web interactiu en 3D de la sala, les 5 barres d'il·luminació, els 34 focus oficials (+ 5 al magatzem), la llum de platea (24 downlights LED) i l'escenografia del **Teatre del Coro (Sentmenat)**.

## Funcions principals
- **Configuració oficial base del teatre** carregada per defecte en **Català** (amb canvi instantani `CAT | ES`).
- **Control conjunt dels 10 grups de llums** i control individual de cada focus (Dimmer, Zoom/Halo, Filtres Lee, Viseres, RGBW, Gobos, Estrobo i Enfocament 3D).
- **Llum de Platea regulable (0–100 %)**, control de fum, teló, cametes i platea.
- **Actors mòbils i catàleg d'atrezzo 3D** (micròfon, faristol, arbre i arbust de cartró, caixes, taula, cadira i monitor).
- **Estudi de Muntatge Avançat i Patch DMX Pro (Univers 1 · 1–512):** editor visual arrossegable de les 5 barres, magatzem d'inventari i mapa interactiu de 512 canals amb detecció de col·lisions.
- **Exportador automàtic de plànols 2D** en `PNG`, `SVG` i `PDF` (2 pàgines).
- **Memòria automàtica per dispositiu (`localStorage`)**, historial **Desfer / Refer (`↶ / ↷`, `Ctrl+Z` / `Ctrl+Y`)**, botó de **Reinici reversible** i **disseny 100 % responsive** per a ordinador, tablet i mòbil.

## Desenvolupament i compilació
L'aplicació es serveix directament des de `index.html` (100 % estàtic, llest per a **Vercel** sense pas de build).

Si es modifica qualsevol mòdul dins `src/`, regenerar els fitxers finals amb:
```bash
python build_app.py
```
Això actualitza automàticament `index.html`, `Teatre_del_Coro_3D.html` i `dist/index.html`.
