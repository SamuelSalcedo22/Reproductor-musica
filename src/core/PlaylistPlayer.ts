import type { Track } from '../types/Track'
import type { TrackEntry } from './TrackEntry'
import { PlaylistLinkedList } from './PlaylistLinkedList'

export class PlaylistPlayer {
  private playlist: PlaylistLinkedList
  private currentEntry: TrackEntry | null = null
  private isPlaying: boolean = false
  private progressSeconds: number = 0

  constructor(playlist: PlaylistLinkedList) {
    this.playlist = playlist
    this.currentEntry = playlist.getHead()
  }

  play(): void { if (this.currentEntry) this.isPlaying = true }
  pause(): void { this.isPlaying = false }
  togglePlay(): void { this.isPlaying ? this.pause() : this.play() }

  next(): Track | null {
    if (!this.currentEntry) return null
    this.currentEntry = this.currentEntry.next ?? this.playlist.getHead()
    this.progressSeconds = 0
    return this.currentEntry?.track ?? null
  }

  prev(): Track | null {
    if (!this.currentEntry) return null
    this.currentEntry = this.currentEntry.prev ?? this.playlist.getTail()
    this.progressSeconds = 0
    return this.currentEntry?.track ?? null
  }

  jumpToTrack(id: string): boolean {
    const entry = this.playlist.findById(id)
    if (entry) {
      this.currentEntry = entry
      this.progressSeconds = 0
      this.isPlaying = true
      return true
    }
    return false
  }

  setProgress(seconds: number): void {
    this.progressSeconds = Math.max(0, seconds)
  }

  tick(): boolean {
    if (!this.isPlaying || !this.currentEntry) return false
    this.progressSeconds++
    if (this.progressSeconds >= this.currentEntry.track.duration) {
      this.next()
      return true
    }
    return false
  }

  syncAfterMutation(): void {
    if (!this.currentEntry || this.playlist.isEmpty()) {
      this.currentEntry = this.playlist.getHead()
      this.isPlaying = false
      this.progressSeconds = 0
    }
  }

  getCurrentTrack(): Track | null { return this.currentEntry?.track ?? null }
  getCurrentEntry(): TrackEntry | null { return this.currentEntry }
  getIsPlaying(): boolean { return this.isPlaying }
  getProgressSeconds(): number { return this.progressSeconds }

  getProgressPercent(): number {
    if (!this.currentEntry) return 0
    const dur = this.currentEntry.track.duration
    return dur === 0 ? 0 : Math.min(100, (this.progressSeconds / dur) * 100)
  }
}
