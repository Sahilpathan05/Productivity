import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonButton,
  IonButtons,
  IonMenuButton,
  IonIcon,
  IonFab,
  IonFabButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonSearchbar,
  IonChip,
  IonRefresher,
  IonRefresherContent,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonNote,
  IonBadge,
  AlertController,
  ToastController,
  ActionSheetController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  documentTextOutline,
  trashOutline,
  createOutline,
  copyOutline,
  timeOutline,
  pricetagOutline,
  ellipsisVerticalOutline,
  searchOutline,
} from 'ionicons/icons';
import { NotesService } from '../../services/notes.service';
import { Note } from '../../interfaces/note.interface';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonButton,
    IonButtons,
    IonMenuButton,
    IonIcon,
    IonFab,
    IonFabButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonSearchbar,
    IonChip,
    IonRefresher,
    IonRefresherContent,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonNote,
    IonBadge,
  ],
  templateUrl: './notes.page.html',
  styleUrls: ['./notes.page.scss'],
})
export class NotesPage implements OnInit {
  private notesService = inject(NotesService);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  private actionSheetCtrl = inject(ActionSheetController);

  notes: Note[] = [];
  filteredNotes: Note[] = [];
  searchQuery = '';

  constructor() {
    addIcons({
      addOutline,
      documentTextOutline,
      trashOutline,
      createOutline,
      copyOutline,
      timeOutline,
      pricetagOutline,
      ellipsisVerticalOutline,
      searchOutline,
    });
  }

  ngOnInit(): void {
    this.loadNotes();
  }

  /**
   * Refresh notes when returning to page
   */
  ionViewWillEnter(): void {
    this.loadNotes();
  }

  /**
   * Load all notes from service
   */
  loadNotes(): void {
    this.notes = this.notesService.getAllNotes();
    this.applySearch();
  }

  /**
   * Apply search filter to notes
   */
  applySearch(): void {
    if (!this.searchQuery.trim()) {
      // Sort by updated date, newest first
      this.filteredNotes = [...this.notes].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    } else {
      this.filteredNotes = this.notesService.searchNotes(this.searchQuery);
    }
  }

  /**
   * Handle search input
   */
  onSearch(event: any): void {
    this.searchQuery = event.detail.value || '';
    this.applySearch();
  }

  /**
   * Handle pull-to-refresh
   */
  handleRefresh(event: any): void {
    this.loadNotes();
    setTimeout(() => {
      event.target.complete();
    }, 500);
  }

  /**
   * Create a new note with quick input
   */
  async createQuickNote(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'New Note',
      inputs: [
        {
          name: 'title',
          type: 'text',
          placeholder: 'Note title',
        },
        {
          name: 'content',
          type: 'textarea',
          placeholder: 'Write your note...',
        },
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Create',
          handler: async (data) => {
            if (data.title?.trim()) {
              const newNote = this.notesService.addNote({
                title: data.title.trim(),
                content: data.content?.trim() || '',
                tags: [],
              });

              this.loadNotes();

              const toast = await this.toastCtrl.create({
                message: 'Note created! 📝',
                duration: 2000,
                color: 'success',
              });
              await toast.present();

              // Navigate to edit the new note
              this.router.navigate(['/note', newNote.id]);
            } else {
              const toast = await this.toastCtrl.create({
                message: 'Please enter a title',
                duration: 2000,
                color: 'danger',
              });
              await toast.present();
              return false;
            }
            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  /**
   * Navigate to note detail/edit page
   */
  openNote(note: Note): void {
    this.router.navigate(['/note', note.id]);
  }

  /**
   * Show note options action sheet
   */
  async showNoteOptions(event: Event, note: Note): Promise<void> {
    event.stopPropagation();

    const actionSheet = await this.actionSheetCtrl.create({
      header: note.title,
      buttons: [
        {
          text: 'Edit',
          icon: 'create-outline',
          handler: () => {
            this.openNote(note);
          },
        },
        {
          text: 'Copy Content',
          icon: 'copy-outline',
          handler: () => {
            this.copyNoteContent(note);
          },
        },
        {
          text: 'Delete',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.confirmDeleteNote(note);
          },
        },
        {
          text: 'Cancel',
          role: 'cancel',
        },
      ],
    });

    await actionSheet.present();
  }

  /**
   * Copy note content to clipboard
   */
  async copyNoteContent(note: Note): Promise<void> {
    const textToCopy = `${note.title}\n\n${note.content}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      const toast = await this.toastCtrl.create({
        message: 'Note copied to clipboard! 📋',
        duration: 2000,
        color: 'success',
      });
      await toast.present();
    } catch (error) {
      const toast = await this.toastCtrl.create({
        message: 'Failed to copy note',
        duration: 2000,
        color: 'danger',
      });
      await toast.present();
    }
  }

  /**
   * Confirm and delete note
   */
  async confirmDeleteNote(note: Note): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Delete Note',
      message: `Are you sure you want to delete "${note.title}"?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            this.notesService.deleteNote(note.id);
            this.loadNotes();

            const toast = await this.toastCtrl.create({
              message: 'Note deleted',
              duration: 2000,
              color: 'danger',
            });
            await toast.present();
          },
        },
      ],
    });

    await alert.present();
  }

  /**
   * Delete note from sliding action
   */
  async deleteNoteSlide(note: Note): Promise<void> {
    await this.confirmDeleteNote(note);
  }

  /**
   * Export all notes as JSON
   */
  async exportNotes(): Promise<void> {
    const json = this.notesService.exportNotes();

    try {
      await navigator.clipboard.writeText(json);
      const toast = await this.toastCtrl.create({
        message: 'All notes copied to clipboard! 📋',
        duration: 2000,
        color: 'success',
      });
      await toast.present();
    } catch (error) {
      const toast = await this.toastCtrl.create({
        message: 'Failed to export notes',
        duration: 2000,
        color: 'danger',
      });
      await toast.present();
    }
  }

  /**
   * Format date for display
   */
  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today, ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  }

  /**
   * Get preview text from note content
   */
  getPreview(content: string, maxLength: number = 100): string {
    if (!content) return 'No content';
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength).trim() + '...';
  }

  /**
   * Get word count for a note
   */
  getWordCount(content: string): number {
    if (!content) return 0;
    return content.trim().split(/\s+/).filter(word => word.length > 0).length;
  }
}
