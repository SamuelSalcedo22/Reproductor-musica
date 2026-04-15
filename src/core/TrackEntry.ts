import type { Track } from '../types/Track'

export class TrackEntry {
  public track: Track
  public prev: TrackEntry | null = null
  public next: TrackEntry | null = null

  constructor(track: Track) {
    this.track = track
  }
}
