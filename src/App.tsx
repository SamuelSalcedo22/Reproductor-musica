import { useState } from 'react'
import { usePlaylist } from './hooks/usePlaylist'
import type { Track } from './types/Track'

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function generateId(): string {
  return 'track-' + Date.now().toString(36)
}

const COVERS = ['🎵','🎸','🎹','🎺','🥁','🎻','🎤','🌟','🔥','💜','🌊','🌙']
const COLORS = ['#FF6B6B','#4ECDC4','#FFE66D','#A29BFE','#FD79A8','#55EFC4','#FDCB6E','#74B9FF']

// ── Portada ──────────────────────────────────────────────────────────────────
function CoverArt({ cover, color, size, radius }: { cover: string; color: string; size: number; radius: number }) {
  const isImage = cover.startsWith('/') || cover.startsWith('http')
  return (
    <div style={{ width: size, height: size, borderRadius: radius, overflow: 'hidden', flexShrink: 0, border: `2px solid ${color}44` }}>
      {isImage
        ? <img src={cover} alt="cover" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        : <div style={{ width: '100%', height: '100%', background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.45 }}>{cover}</div>
      }
    </div>
  )
}

// ── Modal ────────────────────────────────────────────────────────────────────
interface ModalProps {
  onClose: () => void
  onAdd: (track: Track, mode: 'first' | 'last' | 'index', index?: number) => void
  playlistSize: number
}

function AddTrackModal({ onClose, onAdd, playlistSize }: ModalProps) {
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [album, setAlbum] = useState('')
  const [duration, setDuration] = useState('180')
  const [cover, setCover] = useState('🎵')
  const [color, setColor] = useState('#A29BFE')
  const [mode, setMode] = useState<'first' | 'last' | 'index'>('last')
  const [index, setIndex] = useState('0')
  const valid = title.trim() !== '' && artist.trim() !== ''

  const handleSubmit = () => {
    if (!valid) return
    const track: Track = {
      id: generateId(),
      title: title.trim(),
      artist: artist.trim(),
      album: album.trim() || 'Álbum desconocido',
      duration: parseInt(duration) || 180,
      cover,
      color,
      audio: '',
    }
    onAdd(track, mode, parseInt(index))
    onClose()
  }

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#141420', border: '1px solid #2a2a3a', borderRadius: 20, padding: 24, width: '100%', maxWidth: 420 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ color: '#e0e0ff', fontSize: 17, fontWeight: 600 }}>Agregar canción</h2>
          <button onClick={onClose} style={{ color: '#555', background: '#1e1e2e', border: 'none', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontSize: 14 }}>✕</button>
        </div>

        {[['Título *', title, setTitle, 'Nombre de la canción'], ['Artista *', artist, setArtist, 'Nombre del artista']].map(([label, val, setter, ph]) => (
          <div key={label as string} style={{ marginBottom: 14 }}>
            <label style={{ color: '#555', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 4 }}>{label as string}</label>
            <input value={val as string} onChange={(e) => (setter as (v: string) => void)(e.target.value)} placeholder={ph as string}
              style={{ background: '#1e1e2e', border: '1px solid #2a2a3a', color: '#fff', width: '100%', borderRadius: 10, padding: '8px 12px', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
          </div>
        ))}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
          <div>
            <label style={{ color: '#555', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 4 }}>Álbum</label>
            <input value={album} onChange={(e) => setAlbum(e.target.value)} placeholder="Álbum"
              style={{ background: '#1e1e2e', border: '1px solid #2a2a3a', color: '#fff', width: '100%', borderRadius: 10, padding: '8px 12px', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ color: '#555', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 4 }}>Duración (seg)</label>
            <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)}
              style={{ background: '#1e1e2e', border: '1px solid #2a2a3a', color: '#fff', width: '100%', borderRadius: 10, padding: '8px 12px', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ color: '#555', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 6 }}>Portada</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {COVERS.map((e) => (
              <button key={e} onClick={() => setCover(e)}
                style={{ background: cover === e ? '#2a2a4a' : '#1e1e2e', border: cover === e ? '2px solid #7c6fff' : '1px solid #2a2a3a', width: 36, height: 36, borderRadius: 8, fontSize: 18, cursor: 'pointer' }}>
                {e}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ color: '#555', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 6 }}>Color</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {COLORS.map((c) => (
              <button key={c} onClick={() => setColor(c)}
                style={{ background: c, border: color === c ? '3px solid white' : '2px solid transparent', width: 26, height: 26, borderRadius: '50%', cursor: 'pointer' }} />
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ color: '#555', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 6 }}>Insertar en</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['first', 'last', 'index'] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                style={{ flex: 1, background: mode === m ? '#7c6fff' : '#1e1e2e', border: '1px solid', borderColor: mode === m ? '#7c6fff' : '#2a2a3a', color: mode === m ? '#fff' : '#555', borderRadius: 10, padding: '8px 0', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
                {m === 'first' ? 'Inicio' : m === 'last' ? 'Final' : 'Posición'}
              </button>
            ))}
          </div>
          {mode === 'index' && (
            <input type="number" min="0" max={playlistSize} value={index} onChange={(e) => setIndex(e.target.value)}
              style={{ background: '#1e1e2e', border: '1px solid #2a2a3a', color: '#fff', width: '100%', borderRadius: 10, padding: '8px 12px', fontSize: 14, outline: 'none', boxSizing: 'border-box', marginTop: 8 }} />
          )}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose}
            style={{ flex: 1, background: '#1e1e2e', color: '#666', border: '1px solid #2a2a3a', borderRadius: 12, padding: '10px 0', fontSize: 14, cursor: 'pointer' }}>
            Cancelar
          </button>
          <button onClick={handleSubmit} disabled={!valid}
            style={{ flex: 1, background: valid ? '#7c6fff' : '#2a2a3a', color: valid ? '#fff' : '#444', border: 'none', borderRadius: 12, padding: '10px 0', fontSize: 14, cursor: valid ? 'pointer' : 'not-allowed', fontWeight: 600 }}>
            Agregar
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Fila de canción ───────────────────────────────────────────────────────────
interface TrackRowProps {
  track: Track; index: number; isActive: boolean; isPlaying: boolean
  isFavorite: boolean; onPlay: () => void; onRemove: () => void; onFavorite: () => void
}

function TrackRow({ track, index, isActive, isPlaying, isFavorite, onPlay, onRemove, onFavorite }: TrackRowProps) {
  return (
    <div style={{ background: isActive ? `${track.color}11` : '#141420', border: isActive ? `1px solid ${track.color}44` : '1px solid #1e1e2e', borderRadius: 14, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 12, transition: 'all 0.2s' }}>
      <div style={{ width: 22, textAlign: 'center', flexShrink: 0 }}>
        {isPlaying ? <span style={{ color: track.color, fontSize: 11 }}>▶</span> : <span style={{ color: '#333', fontSize: 12 }}>{index + 1}</span>}
      </div>
      <CoverArt cover={track.cover} color={track.color} size={40} radius={8} />
      <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={onPlay}>
        <p style={{ color: isActive ? '#e0e0ff' : '#bbb', fontSize: 14, fontWeight: isActive ? 600 : 400, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</p>
        <p style={{ color: '#555', fontSize: 12, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.artist} · {track.album}</p>
      </div>
      <span style={{ color: '#333', fontSize: 12, flexShrink: 0 }}>{formatTime(track.duration)}</span>
      <button onClick={onFavorite} style={{ color: isFavorite ? '#fd79a8' : '#333', fontSize: 16, background: 'none', border: 'none', cursor: 'pointer', width: 30, height: 30 }}>
        {isFavorite ? '♥' : '♡'}
      </button>
      <button onClick={onRemove} style={{ color: '#333', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', width: 30, height: 30 }}>✕</button>
    </div>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const {
    tracks, currentTrack, isPlaying, progressPercent, progressSeconds,
    favoriteIds, history, searchResults, playlistSize,
    play, togglePlay, nextTrack, prevTrack,
    addTrackFirst, addTrackLast, addTrackAtIndex,
    removeTrack, toggleFavorite, search, clearSearch,
  } = usePlaylist()

  const [showModal, setShowModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'playlist' | 'favorites' | 'history'>('playlist')
  const [searchQuery, setSearchQuery] = useState('')
  const [showBurned, setShowBurned] = useState(false)
  const [burnedTracks, setBurnedTracks] = useState<Track[]>([])

  const displayTracks = searchResults !== null ? searchResults : tracks
  const favoriteTracks = tracks.filter((t) => favoriteIds.has(t.id))

  const handleAdd = (track: Track, mode: 'first' | 'last' | 'index', index?: number) => {
    if (mode === 'first') addTrackFirst(track)
    else if (mode === 'last') addTrackLast(track)
    else addTrackAtIndex(track, index ?? 0)
  }

  const handleBurn = () => {
    const favs = tracks.filter((t) => favoriteIds.has(t.id))
    setBurnedTracks(favs.length > 0 ? favs : tracks)
    setShowBurned(true)
  }

  return (
    <div style={{ background: '#0a0a0f', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 16px 40px' }}>

      {/* Header */}
      <div style={{ width: '100%', maxWidth: 680, paddingTop: 24, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ color: '#e0e0ff', fontSize: 22, fontWeight: 700, letterSpacing: '-0.5px', margin: 0 }}>🎵 SoundChain</h1>
          <p style={{ color: '#444', fontSize: 12, margin: 0 }}>Lista doblemente enlazada · {playlistSize} canciones</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleBurn}
            style={{ background: '#1e1e2e', border: '1px solid #2a2a3a', color: '#fd79a8', borderRadius: 12, padding: '8px 14px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
            🔥 Quemar
          </button>
          <button onClick={() => setShowModal(true)}
            style={{ background: '#7c6fff', color: '#fff', border: 'none', borderRadius: 12, padding: '8px 14px', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>
            + Agregar
          </button>
        </div>
      </div>

      {/* Reproductor */}
      {currentTrack && (
        <div style={{ width: '100%', maxWidth: 680, background: '#141420', border: '1px solid #2a2a3a', borderRadius: 20, padding: 24, marginBottom: 16, boxShadow: `0 0 60px ${currentTrack.color}15` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
            <CoverArt cover={currentTrack.cover} color={currentTrack.color} size={80} radius={16} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ color: '#e0e0ff', fontSize: 18, fontWeight: 700, margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentTrack.title}</p>
              <p style={{ color: '#888', fontSize: 14, margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentTrack.artist}</p>
              <p style={{ color: '#444', fontSize: 12, margin: 0 }}>{currentTrack.album}</p>
            </div>
            <button onClick={() => toggleFavorite(currentTrack)}
              style={{ color: favoriteIds.has(currentTrack.id) ? '#fd79a8' : '#333', fontSize: 22, background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0 }}>
              {favoriteIds.has(currentTrack.id) ? '♥' : '♡'}
            </button>
          </div>

          {/* Progreso */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ background: '#1e1e2e', height: 4, borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ background: currentTrack.color, width: `${progressPercent}%`, height: '100%', borderRadius: 2, transition: 'width 0.5s linear' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
              <span style={{ color: '#444', fontSize: 11 }}>{formatTime(progressSeconds)}</span>
              <span style={{ color: '#444', fontSize: 11 }}>{formatTime(currentTrack.duration)}</span>
            </div>
          </div>

          {/* Controles */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 32 }}>
            <button onClick={prevTrack} style={{ color: '#555', fontSize: 22, background: 'none', border: 'none', cursor: 'pointer' }}>⏮</button>
            <button onClick={togglePlay}
              style={{ background: currentTrack.color, color: '#fff', width: 54, height: 54, borderRadius: '50%', border: 'none', fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {isPlaying ? '⏸' : '▶'}
            </button>
            <button onClick={nextTrack} style={{ color: '#555', fontSize: 22, background: 'none', border: 'none', cursor: 'pointer' }}>⏭</button>
          </div>
        </div>
      )}

      {/* Búsqueda */}
      <div style={{ width: '100%', maxWidth: 680, marginBottom: 12 }}>
        <div style={{ background: '#141420', border: '1px solid #1e1e2e', borderRadius: 12, display: 'flex', alignItems: 'center', padding: '8px 12px', gap: 8 }}>
          <span style={{ color: '#444' }}>🔍</span>
          <input value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); search(e.target.value) }}
            placeholder="Buscar por título o artista..."
            style={{ background: 'transparent', color: '#e0e0ff', flex: 1, border: 'none', outline: 'none', fontSize: 14 }} />
          {searchQuery && <button onClick={() => { setSearchQuery(''); clearSearch() }} style={{ color: '#444', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ width: '100%', maxWidth: 680, marginBottom: 12 }}>
        <div style={{ background: '#141420', border: '1px solid #1e1e2e', borderRadius: 14, padding: 4, display: 'flex', gap: 4 }}>
          {(['playlist', 'favorites', 'history'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ flex: 1, background: activeTab === tab ? '#2a2a4a' : 'transparent', color: activeTab === tab ? '#e0e0ff' : '#444', border: 'none', borderRadius: 10, padding: '8px 0', fontSize: 13, cursor: 'pointer', fontWeight: activeTab === tab ? 600 : 400 }}>
              {tab === 'playlist' ? `📋 Lista (${playlistSize})` : tab === 'favorites' ? `♥ Favoritos (${favoriteTracks.length})` : '🕘 Historial'}
            </button>
          ))}
        </div>
      </div>

      {/* Lista */}
      <div style={{ width: '100%', maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {activeTab === 'playlist' && (
          displayTracks.length === 0
            ? <p style={{ color: '#333', textAlign: 'center', padding: '48px 0', fontSize: 14 }}>No hay canciones en la lista</p>
            : displayTracks.map((track, idx) => (
              <TrackRow key={track.id} track={track} index={idx}
                isActive={currentTrack?.id === track.id}
                isPlaying={isPlaying && currentTrack?.id === track.id}
                isFavorite={favoriteIds.has(track.id)}
                onPlay={() => play(track)}
                onRemove={() => removeTrack(track.id)}
                onFavorite={() => toggleFavorite(track)} />
            ))
        )}

        {activeTab === 'favorites' && (
          favoriteTracks.length === 0
            ? <p style={{ color: '#333', textAlign: 'center', padding: '48px 0', fontSize: 14 }}>Presiona ♡ en cualquier canción para agregarla aquí.</p>
            : favoriteTracks.map((track, idx) => (
              <TrackRow key={track.id} track={track} index={idx}
                isActive={currentTrack?.id === track.id}
                isPlaying={isPlaying && currentTrack?.id === track.id}
                isFavorite={true}
                onPlay={() => play(track)}
                onRemove={() => removeTrack(track.id)}
                onFavorite={() => toggleFavorite(track)} />
            ))
        )}

        {activeTab === 'history' && (
          history.length === 0
            ? <p style={{ color: '#333', textAlign: 'center', padding: '48px 0', fontSize: 14 }}>El historial aparecerá aquí mientras reproduces.</p>
            : history.map((track, idx) => (
              <div key={`${track.id}-${idx}`}
                style={{ background: '#141420', border: '1px solid #1e1e2e', borderRadius: 14, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <CoverArt cover={track.cover} color={track.color} size={36} radius={6} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: '#bbb', fontSize: 14, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</p>
                  <p style={{ color: '#444', fontSize: 12, margin: 0 }}>{track.artist}</p>
                </div>
                <span style={{ color: '#333', fontSize: 11 }}>#{history.length - idx}</span>
              </div>
            ))
        )}
      </div>

      {showModal && <AddTrackModal onClose={() => setShowModal(false)} onAdd={handleAdd} playlistSize={playlistSize} />}

      {showBurned && (
        <div onClick={(e) => e.target === e.currentTarget && setShowBurned(false)}
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ background: '#141420', border: '1px solid #fd79a822', borderRadius: 20, padding: 24, width: '100%', maxWidth: 400, maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h2 style={{ color: '#fd79a8', fontSize: 17, fontWeight: 600, margin: 0 }}>🔥 Playlist quemada</h2>
              <button onClick={() => setShowBurned(false)} style={{ color: '#555', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>✕</button>
            </div>
            <p style={{ color: '#444', fontSize: 13, marginBottom: 16 }}>{burnedTracks.length} canciones en esta colección especial.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {burnedTracks.map((track) => (
                <div key={track.id} style={{ background: '#1e1e2e', border: '1px solid #2a2a3a', borderRadius: 12, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <CoverArt cover={track.cover} color={track.color} size={36} radius={6} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: '#ccc', fontSize: 13, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</p>
                    <p style={{ color: '#444', fontSize: 11, margin: 0 }}>{track.artist}</p>
                  </div>
                  <span style={{ color: track.color, fontSize: 11 }}>{formatTime(track.duration)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
