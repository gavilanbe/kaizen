import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  Coins,
  Crosshair,
  Gauge,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Swords,
  Zap,
} from 'lucide-react'
import './App.css'
import { createKaizenGame } from './game/createKaizenGame'
import { gameEvents, type HudSnapshot } from './game/gameEvents'
import { INITIAL_HUD, iconPath, towerRoster } from './game/gameData'

function GameStage() {
  const hostRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const parent = hostRef.current
    if (!parent) {
      return
    }

    parent.replaceChildren()
    const game = createKaizenGame(parent)
    return () => {
      game.destroy(true)
      parent.replaceChildren()
    }
  }, [])

  return <div ref={hostRef} className="game-host" aria-label="Kaizen battlefield" />
}

function StatusPill({ hud }: { hud: HudSnapshot }) {
  const label = {
    ready: 'Listo',
    running: 'Combate',
    paused: 'Pausa',
    victory: 'Victoria',
    defeat: 'Derrota',
  }[hud.status]

  return <span className={`status-pill status-${hud.status}`}>{label}</span>
}

function App() {
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD)

  useEffect(() => gameEvents.onHud(setHud), [])

  const selectedTower = useMemo(
    () => towerRoster.find((tower) => tower.id === hud.selectedTowerId) ?? towerRoster[0],
    [hud.selectedTowerId],
  )

  const canLaunch = hud.status === 'ready'
  const canPause = hud.status === 'running' || hud.status === 'paused'

  return (
    <main className="kaizen-app">
      <section className="game-frame" aria-label="Kaizen">
        <GameStage />

        <div className="screen-glass" aria-hidden="true" />

        <header className="hud-top">
          <div className="brand-lockup">
            <div className="brand-mark">K</div>
            <div>
              <h1>Kaizen</h1>
              <p>Defense Circuit</p>
            </div>
          </div>

          <div className="wave-readout">
            <span>WAVE {hud.wave}/{hud.waveTotal}</span>
            <strong>{hud.message}</strong>
          </div>

          <div className="resource-strip" aria-label="Partida">
            <StatusPill hud={hud} />
            <div className="metric danger">
              <HeartPulse size={17} aria-hidden="true" />
              <span>{hud.lives}</span>
            </div>
            <div className="metric gold">
              <Coins size={17} aria-hidden="true" />
              <span>{hud.coins}</span>
            </div>
            <div className="metric blue">
              <Shield size={17} aria-hidden="true" />
              <span>{hud.enemies}</span>
            </div>
          </div>
        </header>

        <div className="command-rail">
          <button
            type="button"
            className="command primary"
            disabled={!canLaunch}
            onClick={() => gameEvents.emitCommand({ type: 'startWave' })}
            title="Lanzar oleada"
          >
            <Play size={18} aria-hidden="true" />
            <span>Oleada</span>
          </button>
          <button
            type="button"
            className="command"
            disabled={!canPause}
            onClick={() => gameEvents.emitCommand({ type: 'togglePause' })}
            title={hud.status === 'paused' ? 'Reanudar' : 'Pausar'}
          >
            {hud.status === 'paused' ? (
              <Play size={18} aria-hidden="true" />
            ) : (
              <Pause size={18} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className={`command ${hud.speed > 1 ? 'active' : ''}`}
            onClick={() => gameEvents.emitCommand({ type: 'toggleSpeed' })}
            title="Alternar velocidad"
          >
            <Gauge size={18} aria-hidden="true" />
            <span>{hud.speed > 1 ? '2X' : '1X'}</span>
          </button>
          <button
            type="button"
            className="command"
            onClick={() => gameEvents.emitCommand({ type: 'restart' })}
            title="Reiniciar"
          >
            <RotateCcw size={18} aria-hidden="true" />
          </button>
        </div>

        <aside className="loadout-card" aria-label="Pokémon seleccionado">
          <img
            className="selected-icon"
            src={iconPath(selectedTower.dex)}
            alt=""
            width="48"
            height="36"
          />
          <div className="selected-copy">
            <span>Activo</span>
            <strong>{selectedTower.name}</strong>
            <p>{selectedTower.trait}</p>
          </div>
          <div className="tower-stats">
            <div>
              <Coins size={15} aria-hidden="true" />
              <span>{selectedTower.cost}</span>
            </div>
            <div>
              <Crosshair size={15} aria-hidden="true" />
              <span>{selectedTower.range}</span>
            </div>
            <div>
              <Swords size={15} aria-hidden="true" />
              <span>{selectedTower.damage}</span>
            </div>
            <div>
              <Zap size={15} aria-hidden="true" />
              <span>{Math.round(60000 / selectedTower.fireRate)}</span>
            </div>
          </div>
        </aside>

        <div className="score-chip">
          <span>{hud.built} torres</span>
          <span>{hud.score} pts</span>
        </div>

        <nav className="party-dock" aria-label="Party">
          {towerRoster.map((tower) => (
            <button
              key={tower.id}
              type="button"
              className={`tower-card ${tower.id === hud.selectedTowerId ? 'selected' : ''}`}
              onClick={() => gameEvents.emitCommand({ type: 'selectTower', towerId: tower.id })}
              aria-pressed={tower.id === hud.selectedTowerId}
              style={{ '--tower-color': tower.color } as CSSProperties}
            >
              <span className="tower-card-icon">
                <img src={iconPath(tower.dex)} alt="" width="40" height="30" />
              </span>
              <span className="tower-copy">
                <strong>{tower.name}</strong>
                <span>{tower.role}</span>
              </span>
              <span className="tower-cost">{tower.cost}</span>
            </button>
          ))}
        </nav>
      </section>
    </main>
  )
}

export default App
