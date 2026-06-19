<p align="center">
  <img src="docs/screenshots/01-title.png" width="640" alt="Kaizen Tower Defense">
</p>

<h1 align="center">🗼 Kaizen Tower Defense</h1>

<p align="center"><em>Defiende la ruta, mejora tus torres y aguanta cada oleada. Un Tower Defense web con criaturas estilo Pokémon.</em></p>

<p align="center">
  <a href="https://gavilanbe.github.io/kaizen/"><img src="https://img.shields.io/badge/▶_jugar_ahora-2ea44f?style=flat-square" alt="Jugar ahora"></a>
  <img src="https://img.shields.io/badge/Phaser-4-8e44ad?style=flat-square" alt="Phaser 4">
  <img src="https://img.shields.io/badge/React-19-61dafb?style=flat-square" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-3178c6?style=flat-square" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-8-646cff?style=flat-square" alt="Vite">
  <img src="https://img.shields.io/badge/licencia-MIT-blue?style=flat-square" alt="MIT">
</p>

---

## Qué es esto

**Kaizen** es un Tower Defense que corre entero en el navegador. Los enemigos recorren una ruta serpenteante y tu trabajo es colocar y mejorar torres en los puntos de construcción para frenarlos antes de que lleguen al final. El motor de juego es **Phaser 4** incrustado dentro de una app **React**, con un HUD reactivo que gestiona economía, oleadas y mejoras. Los sprites son iconos cacheados localmente al estilo de los juegos clásicos de criaturas.

## 🎮 Cómo se juega

| Acción | Cómo |
|---|---|
| 🏰 Construir torre | Toca un punto de construcción libre del mapa y elige una criatura |
| ⬆️ Mejorar torre | Selecciona una torre ya colocada y sube su nivel con tu oro |
| 🌊 Lanzar oleada | Pulsa **Oleada** cuando estés listo para el siguiente grupo de enemigos |
| 💰 Gestionar economía | Cada enemigo derrotado da oro; gástalo en torres y mejoras |
| ❤️ Sobrevivir | Si los enemigos llegan al final pierdes vidas — aguanta las 6 oleadas |

Cada criatura tiene un rol distinto: cadencia alta, control, DPS corto, splash, francotirador o tempo. Combinarlas bien es la clave para no quedarte sin vidas.

## 📸 Capturas

<p align="center">
  <img src="docs/screenshots/02-play.png" width="420" alt="Selección de torres">
  &nbsp;
  <img src="docs/screenshots/03-action.png" width="420" alt="Partida en curso">
</p>

## ▶️ Jugar

- 🌐 **Online:** [gavilanbe.github.io/kaizen](https://gavilanbe.github.io/kaizen/)
- 💻 **En local:**

```bash
npm install
npm run dev      # servidor de desarrollo (Vite)
npm run build    # build de producción → dist/
npm run preview  # sirve el build de producción
```

Abre la URL que indique Vite (por defecto `http://localhost:5173`).

## 🛠️ Bajo el capó

- ⚛️ **React 19** para el HUD y el ciclo de vida de la partida.
- 🎯 **Phaser 4** como motor de juego, montado dentro del componente React.
- 🔷 **TypeScript** en todo el código.
- 🧮 Balance, sprites y datos de oleadas centralizados en `src/game/gameData.ts`.
- 🔌 Comunicación juego ↔ UI mediante un bus de eventos (`gameEvents.ts`).
- ⚡ **Vite 8** para el bundling, con `base: './'` para servir desde un subpath de GitHub Pages.
- 🚀 Despliegue automático a **GitHub Pages** vía GitHub Actions en cada push a `main`.

## 📦 Créditos

Hecho con cariño por [@gavilanbe](https://github.com/gavilanbe). Proyecto personal para experimentar con Phaser + React. Sprites de criaturas cacheados localmente con fines no comerciales.

## 📄 Licencia

[MIT](LICENSE)
