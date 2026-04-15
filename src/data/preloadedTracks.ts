import type { Track } from '../types/Track'

export const preloadedTracks: Track[] = [
  {
    id: 'track-001',
    title: 'Canción 1',
    artist: 'Artista 1',
    album: 'Álbum 1',
    duration: 200,
    cover: '/music/covers/covers1.jpg',
    color: '#FF6B6B',
    audio: '/music/music1.mp3',
  },
  {
    id: 'track-002',
    title: 'Canción 2',
    artist: 'Artista 2',
    album: 'Álbum 2',
    duration: 200,
    cover: '/music/covers/covers2.jpg',
    color: '#4ECDC4',
    audio: '/music/music2.mp3',
  },
]
