import { Injectable, signal, computed } from '@angular/core';
import { Note } from '../interfaces/note.interface';

const STORAGE_KEY = 'productivity-notes';

/**
 * NotesService
 * Handles all CRUD operations for notes with localStorage persistence
 */
@Injectable({
  providedIn: 'root',
})
export class NotesService {
  private notesSignal = signal<Note[]>([]);

  notes = computed(() => this.notesSignal());

  constructor() {
    this.loadNotes();
  }

  /**
   * Load notes from localStorage
   */
  private loadNotes(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Note[];
        this.notesSignal.set(parsed);
      }
    } catch (error) {
      console.error('Error loading notes:', error);
      this.notesSignal.set([]);
    }
  }

  /**
   * Save notes to localStorage
   */
  private saveNotes(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.notesSignal()));
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get all notes
   */
  getAllNotes(): Note[] {
    return this.notesSignal();
  }

  /**
   * Get note by ID
   */
  getNoteById(id: string): Note | undefined {
    return this.notesSignal().find((n) => n.id === id);
  }

  /**
   * Add new note
   */
  addNote(noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note {
    const now = new Date().toISOString();
    const newNote: Note = {
      ...noteData,
      id: this.generateId(),
      createdAt: now,
      updatedAt: now,
    };

    this.notesSignal.update((notes) => [...notes, newNote]);
    this.saveNotes();
    return newNote;
  }

  /**
   * Update existing note
   */
  updateNote(id: string, updates: Partial<Note>): Note | null {
    const index = this.notesSignal().findIndex((n) => n.id === id);
    if (index === -1) return null;

    const updatedNote: Note = {
      ...this.notesSignal()[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.notesSignal.update((notes) => {
      const newNotes = [...notes];
      newNotes[index] = updatedNote;
      return newNotes;
    });

    this.saveNotes();
    return updatedNote;
  }

  /**
   * Delete note
   */
  deleteNote(id: string): boolean {
    const initialLength = this.notesSignal().length;
    this.notesSignal.update((notes) => notes.filter((n) => n.id !== id));

    if (this.notesSignal().length < initialLength) {
      this.saveNotes();
      return true;
    }
    return false;
  }

  /**
   * Search notes by title, content, or tags
   */
  searchNotes(query: string): Note[] {
    const lowerQuery = query.toLowerCase().trim();
    if (!lowerQuery) return this.notesSignal();

    return this.notesSignal().filter(
      (n) =>
        n.title.toLowerCase().includes(lowerQuery) ||
        n.content.toLowerCase().includes(lowerQuery) ||
        n.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
    );
  }

  /**
   * Export notes as JSON string
   */
  exportNotes(): string {
    return JSON.stringify(this.notesSignal(), null, 2);
  }
}
