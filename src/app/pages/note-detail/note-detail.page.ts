import { Component, OnInit, OnDestroy, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonBackButton,
  IonIcon,
  IonInput,
  IonTextarea,
  IonChip,
  IonLabel,
  IonCard,
  IonCardContent,
  IonNote,
  IonItem,
  IonList,
  ToastController,
  AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  saveOutline,
  trashOutline,
  createOutline,
  closeOutline,
  addOutline,
  pricetagOutline,
  timeOutline,
  copyOutline,
  checkmarkOutline,
  documentTextOutline,
} from 'ionicons/icons';
import { NotesService } from '../../services/notes.service';
import { Note } from '../../interfaces/note.interface';

@Component({
  selector: 'app-note-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonButtons,
    IonBackButton,
    IonIcon,
    IonInput,
    IonTextarea,
    IonChip,
    IonLabel,
    IonCard,
    IonCardContent,
    IonNote,
    IonItem,
    IonList,
  ],
  templateUrl: './note-detail.page.html',
  styleUrls: ['./note-detail.page.scss'],
})
export class NoteDetailPage implements OnInit, OnDestroy {
  private notesService = inject(NotesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastCtrl = inject(ToastController);
  private alertCtrl = inject(AlertController);

  @ViewChild('contentTextarea') contentTextarea!: ElementRef;

  // Note data
  note: Note | null = null;
  isNewNote = false;

  // Editable fields
  title = '';
  content = '';
  tags: string[] = [];
  newTag = '';

  // Auto-save
  autoSaveTimeout: any = null;
  hasUnsavedChanges = false;
  lastSaved: Date | null = null;

  constructor() {
    addIcons({
      saveOutline,
      trashOutline,
      createOutline,
      closeOutline,
      addOutline,
      pricetagOutline,
      timeOutline,
      copyOutline,
      checkmarkOutline,
      documentTextOutline,
    });
  }

  ngOnInit(): void {
    this.loadNote();
  }

  ngOnDestroy(): void {
    // Save any pending changes before leaving
    if (this.hasUnsavedChanges) {
      this.saveNote(false);
    }
    if (this.autoSaveTimeout) {
      clearTimeout(this.autoSaveTimeout);
    }
  }

  /**
   * Load note from route parameter or create new
   */
  loadNote(): void {
    const noteId = this.route.snapshot.paramMap.get('id');

    if (noteId === 'new') {
      // Creating a new note
      this.isNewNote = true;
      this.title = '';
      this.content = '';
      this.tags = [];
    } else if (noteId) {
      // Editing existing note
      this.note = this.notesService.getNoteById(noteId) || null;
      if (this.note) {
        this.title = this.note.title;
        this.content = this.note.content;
        this.tags = [...this.note.tags];
      } else {
        // Note not found, go back
        this.router.navigate(['/notes']);
      }
    }
  }

  /**
   * Handle content changes for auto-save
   */
  onContentChange(): void {
    this.hasUnsavedChanges = true;
    this.triggerAutoSave();
  }

  /**
   * Trigger auto-save after delay
   */
  triggerAutoSave(): void {
    if (this.autoSaveTimeout) {
      clearTimeout(this.autoSaveTimeout);
    }

    this.autoSaveTimeout = setTimeout(() => {
      this.saveNote(false);
    }, 2000); // Auto-save after 2 seconds of inactivity
  }

  /**
   * Save note
   */
  async saveNote(showToast: boolean = true): Promise<void> {
    // Validate title
    if (!this.title.trim()) {
      if (showToast) {
        const toast = await this.toastCtrl.create({
          message: 'Please enter a title',
          duration: 2000,
          color: 'danger',
        });
        await toast.present();
      }
      return;
    }

    const noteData = {
      title: this.title.trim(),
      content: this.content,
      tags: this.tags,
    };

    if (this.isNewNote) {
      // Create new note
      this.note = this.notesService.addNote(noteData);
      this.isNewNote = false;
    } else if (this.note) {
      // Update existing note
      this.notesService.updateNote(this.note.id, noteData);
      this.note = this.notesService.getNoteById(this.note.id) || this.note;
    }

    this.hasUnsavedChanges = false;
    this.lastSaved = new Date();

    if (showToast) {
      const toast = await this.toastCtrl.create({
        message: 'Note saved! ✅',
        duration: 1500,
        color: 'success',
        position: 'bottom',
      });
      await toast.present();
    }
  }

  /**
   * Add a new tag
   */
  async addTag(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Add Tag',
      inputs: [
        {
          name: 'tag',
          type: 'text',
          placeholder: 'Enter tag name',
        },
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Add',
          handler: (data) => {
            if (data.tag?.trim()) {
              const tag = data.tag.trim().toLowerCase();
              if (!this.tags.includes(tag)) {
                this.tags.push(tag);
                this.onContentChange();
              }
            }
          },
        },
      ],
    });

    await alert.present();
  }

  /**
   * Remove a tag
   */
  removeTag(tag: string): void {
    this.tags = this.tags.filter((t) => t !== tag);
    this.onContentChange();
  }

  /**
   * Copy note content to clipboard
   */
  async copyContent(): Promise<void> {
    const textToCopy = `${this.title}\n\n${this.content}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      const toast = await this.toastCtrl.create({
        message: 'Copied to clipboard! 📋',
        duration: 2000,
        color: 'success',
      });
      await toast.present();
    } catch (error) {
      const toast = await this.toastCtrl.create({
        message: 'Failed to copy',
        duration: 2000,
        color: 'danger',
      });
      await toast.present();
    }
  }

  /**
   * Delete the note
   */
  async deleteNote(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Delete Note',
      message: 'Are you sure you want to delete this note? This cannot be undone.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            if (this.note) {
              this.notesService.deleteNote(this.note.id);
            }

            const toast = await this.toastCtrl.create({
              message: 'Note deleted',
              duration: 2000,
              color: 'danger',
            });
            await toast.present();

            this.router.navigate(['/notes']);
          },
        },
      ],
    });

    await alert.present();
  }

  /**
   * Get word count
   */
  getWordCount(): number {
    if (!this.content) return 0;
    return this.content.trim().split(/\s+/).filter((word) => word.length > 0).length;
  }

  /**
   * Get character count
   */
  getCharacterCount(): number {
    return this.content.length;
  }

  /**
   * Format timestamp for display
   */
  formatTimestamp(dateStr: string | undefined): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  /**
   * Get auto-save status text
   */
  getSaveStatus(): string {
    if (this.hasUnsavedChanges) {
      return 'Unsaved changes...';
    }
    if (this.lastSaved) {
      return `Saved at ${this.lastSaved.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    }
    return '';
  }
}
