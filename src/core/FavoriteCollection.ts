import type { Track } from '../types/Track'

export class FavoriteCollection {
  private favorites: Map<string, Track> = new Map()

  add(track: Track): void { this.favorites.set(track.id, track) }
  remove(id: string): void { this.favorites.delete(id) }

  toggle(track: Track): boolean {
    if (this.favorites.has(track.id)) { this.remove(track.id); return false }
    this.add(track); return true
  }

  isFavorite(id: string): boolean { return this.favorites.has(id) }
  getAll(): Track[] { return Array.from(this.favorites.values()) }
  getCount(): number { return this.favorites.size }
}
