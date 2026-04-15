import type { Track } from '../types/Track'
import { TrackEntry } from './TrackEntry'

export class PlaylistLinkedList {
  private head: TrackEntry | null = null
  private tail: TrackEntry | null = null
  private size: number = 0

  addFirst(track: Track): TrackEntry {
    const entry = new TrackEntry(track)
    if (this.head === null) {
      this.head = entry
      this.tail = entry
    } else {
      entry.next = this.head
      this.head.prev = entry
      this.head = entry
    }
    this.size++
    return entry
  }

  addLast(track: Track): TrackEntry {
    const entry = new TrackEntry(track)
    if (this.tail === null) {
      this.head = entry
      this.tail = entry
    } else {
      entry.prev = this.tail
      this.tail.next = entry
      this.tail = entry
    }
    this.size++
    return entry
  }

  addAtIndex(track: Track, index: number): TrackEntry {
    if (index <= 0) return this.addFirst(track)
    if (index >= this.size) return this.addLast(track)
    const entry = new TrackEntry(track)
    let current = this.head
    for (let i = 0; i < index; i++) current = current!.next
    const prev = current!.prev!
    entry.prev = prev
    entry.next = current!
    prev.next = entry
    current!.prev = entry
    this.size++
    return entry
  }

  removeByTrackId(id: string): boolean {
    let current = this.head
    while (current !== null) {
      if (current.track.id === id) {
        if (current.prev !== null) current.prev.next = current.next
        else this.head = current.next
        if (current.next !== null) current.next.prev = current.prev
        else this.tail = current.prev
        current.prev = null
        current.next = null
        this.size--
        return true
      }
      current = current.next
    }
    return false
  }

  getHead(): TrackEntry | null { return this.head }
  getTail(): TrackEntry | null { return this.tail }

  findById(id: string): TrackEntry | null {
    let current = this.head
    while (current !== null) {
      if (current.track.id === id) return current
      current = current.next
    }
    return null
  }

  search(query: string): Track[] {
    const results: Track[] = []
    const q = query.toLowerCase()
    let current = this.head
    while (current !== null) {
      if (
        current.track.title.toLowerCase().includes(q) ||
        current.track.artist.toLowerCase().includes(q)
      ) results.push(current.track)
      current = current.next
    }
    return results
  }

  toArray(): Track[] {
    const result: Track[] = []
    let current = this.head
    while (current !== null) {
      result.push(current.track)
      current = current.next
    }
    return result
  }

  getSize(): number { return this.size }
  isEmpty(): boolean { return this.size === 0 }

  clear(): void {
    this.head = null
    this.tail = null
    this.size = 0
  }
}
