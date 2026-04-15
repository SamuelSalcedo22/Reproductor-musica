import { useState, useEffect, useRef, useCallback } from 'react'
import type { Track } from '../types/Track'
import { PlaylistLinkedList } from '../core/PlaylistLinkedList'
import { PlaylistPlayer } from '../core/PlaylistPlayer'
import { FavoriteCollection } from '../core/FavoriteCollection'
import { PlaylistHistory } from '../core/PlaylistHistory'
import { preloadedTracks } from '../data/preloadedTracks'

export function usePlaylist() {
  const listRef = useRef(new PlaylistLinkedList())
  const playerRef = useRef<PlaylistPlayer | null>(null)
  const favoritesRef = useRef(new FavoriteCollection())
  const historyRef = useRef(new PlaylistHistory())
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const initializedRef = useRef(false)

  const [tracks, setTracks] = useState<Track[]>([])
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progressPercent, setProgressPercent] = useState(0)
  const [progressSeconds, setProgressSeconds] = useState(0)
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set())
  const [history, setHistory] = useState<Track[]>([])
  const [searchResults, setSearchResults] = useState<Track[] | null>(null)

  const syncState = useCallback(() => {
    const list = listRef.current
    const player = playerRef.current
    setTracks(list.toArray())
    setCurrentTrack(player?.getCurrentTrack() ?? null)
    setIsPlaying(player?.getIsPlaying() ?? false)
    setFavoriteIds(new Set(favoritesRef.current.getAll().map((t) => t.id)))
    setHistory(historyRef.current.getAll().reverse().slice(0, 20))
  }, [])

  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true
    audioRef.current = new Audio()
    const list = listRef.current
    preloadedTracks.forEach((track) => list.addLast(track))
    playerRef.current = new PlaylistPlayer(list)
    syncState()
  }, [syncState])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onTimeUpdate = () => {
      const duration = audio.duration || 1
      setProgressSeconds(Math.floor(audio.currentTime))
      setProgressPercent((audio.currentTime / duration) * 100)
    }
    const onEnded = () => {
      const player = playerRef.current
      if (!player) return
      const next = player.next()
      if (next && audioRef.current) {
        historyRef.current.push(next)
        audioRef.current.src = next.audio
        audioRef.current.play().catch(() => {})
      }
      syncState()
    }
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('ended', onEnded)
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('ended', onEnded)
    }
  }, [syncState])

  const play = useCallback((track?: Track) => {
    const player = playerRef.current
    const audio = audioRef.current
    if (!player || !audio) return
    if (track) {
      player.jumpToTrack(track.id)
      historyRef.current.push(track)
      audio.src = track.audio
      audio.play().catch((e) => console.error('Audio error:', e))
    } else {
      player.play()
      audio.play().catch((e) => console.error('Audio error:', e))
    }
    syncState()
  }, [syncState])

  const pause = useCallback(() => {
    playerRef.current?.pause()
    audioRef.current?.pause()
    syncState()
  }, [syncState])

  const togglePlay = useCallback(() => {
    const player = playerRef.current
    const audio = audioRef.current
    if (!player || !audio) return
    if (player.getIsPlaying()) {
      player.pause()
      audio.pause()
    } else {
      player.play()
      audio.play().catch((e) => console.error('Audio error:', e))
    }
    syncState()
  }, [syncState])

  const nextTrack = useCallback(() => {
    const player = playerRef.current
    const audio = audioRef.current
    if (!player || !audio) return
    const wasPlaying = player.getIsPlaying()
    const track = player.next()
    if (track) {
      historyRef.current.push(track)
      audio.src = track.audio
      if (wasPlaying) audio.play().catch(() => {})
    }
    syncState()
  }, [syncState])

  const prevTrack = useCallback(() => {
    const player = playerRef.current
    const audio = audioRef.current
    if (!player || !audio) return
    const wasPlaying = player.getIsPlaying()
    const track = player.prev()
    if (track) {
      audio.src = track.audio
      if (wasPlaying) audio.play().catch(() => {})
    }
    syncState()
  }, [syncState])

  const addTrackFirst = useCallback((track: Track) => {
    listRef.current.addFirst(track)
    playerRef.current?.syncAfterMutation()
    syncState()
  }, [syncState])

  const addTrackLast = useCallback((track: Track) => {
    listRef.current.addLast(track)
    playerRef.current?.syncAfterMutation()
    syncState()
  }, [syncState])

  const addTrackAtIndex = useCallback((track: Track, index: number) => {
    listRef.current.addAtIndex(track, index)
    playerRef.current?.syncAfterMutation()
    syncState()
  }, [syncState])

  const removeTrack = useCallback((id: string) => {
    const player = playerRef.current
    const audio = audioRef.current
    const wasCurrentTrack = player?.getCurrentTrack()?.id === id
    listRef.current.removeByTrackId(id)
    if (wasCurrentTrack && audio) {
      audio.pause()
      audio.src = ''
      player?.syncAfterMutation()
      const newCurrent = player?.getCurrentTrack()
      if (newCurrent?.audio) audio.src = newCurrent.audio
    }
    syncState()
  }, [syncState])

  const toggleFavorite = useCallback((track: Track) => {
    favoritesRef.current.toggle(track)
    syncState()
  }, [syncState])

  const search = useCallback((query: string) => {
    if (!query.trim()) { setSearchResults(null); return }
    setSearchResults(listRef.current.search(query))
  }, [])

  const clearSearch = useCallback(() => setSearchResults(null), [])

  const setProgress = useCallback((seconds: number) => {
    if (audioRef.current) audioRef.current.currentTime = seconds
    playerRef.current?.setProgress(seconds)
    syncState()
  }, [syncState])

  return {
    tracks, currentTrack, isPlaying, progressPercent, progressSeconds,
    favoriteIds, history, searchResults, playlistSize: tracks.length,
    play, pause, togglePlay, nextTrack, prevTrack,
    addTrackFirst, addTrackLast, addTrackAtIndex,
    removeTrack, toggleFavorite, search, clearSearch, setProgress,
  }
}
