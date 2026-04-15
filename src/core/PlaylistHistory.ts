import type { Track } from '../types/Track'

export class PlaylistHistory {
  private history: Track[] = []
  private readonly maxSize: number

  constructor(maxSize: number = 50) { this.maxSize = maxSize }

  push(track: Track): void {
    this.history.push(track)
    if (this.history.length > this.maxSize) this.history.shift()
  }

  getLast(): Track | null {
    return this.history.length > 0 ? this.history[this.history.length - 1] : null
  }

  getAll(): Track[] { return [...this.history] }
  clear(): void { this.history = [] }
  getCount(): number { return this.history.length }
}
