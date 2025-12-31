import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonDatetime,
  IonModal,
  IonButton,
  IonButtons,
  IonBackButton,
  IonIcon,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonChip,
  IonBadge,
  IonNote,
  ToastController,
  AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  saveOutline,
  trashOutline,
  createOutline,
  checkmarkCircleOutline,
  checkmarkCircle,
  calendarOutline,
  folderOutline,
  timeOutline,
  colorPaletteOutline,
  checkmarkOutline,
} from 'ionicons/icons';
import { TaskService } from '../../services/task.service';
import { Task, TaskCategory, TASK_COLORS } from '../../interfaces/task.interface';

@Component({
  selector: 'app-task-details',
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
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonDatetime,
    IonModal,
    IonButton,
    IonButtons,
    IonBackButton,
    IonIcon,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonChip,
    IonBadge,
    IonNote,
  ],
  templateUrl: './task-details.page.html',
  styleUrls: ['./task-details.page.scss'],
})
export class TaskDetailsPage implements OnInit {
  private taskService = inject(TaskService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastCtrl = inject(ToastController);
  private alertCtrl = inject(AlertController);

  task: Task | null = null;
  isEditing = false;

  // Editable fields
  editTitle = '';
  editDescription = '';
  editCategory: TaskCategory = TaskCategory.Personal;
  editDueDate: string | null = null;
  editColor = '';

  categories = Object.values(TaskCategory);
  colors = TASK_COLORS;

  constructor() {
    addIcons({
      saveOutline,
      trashOutline,
      createOutline,
      checkmarkCircleOutline,
      checkmarkCircle,
      calendarOutline,
      folderOutline,
      timeOutline,
      colorPaletteOutline,
      checkmarkOutline,
    });
  }

  ngOnInit(): void {
    this.loadTask();
  }

  /**
   * Load task from route parameter
   */
  loadTask(): void {
    const taskId = this.route.snapshot.paramMap.get('id');
    if (taskId) {
      this.task = this.taskService.getTaskById(taskId) || null;
      if (this.task) {
        this.resetEditFields();
      }
    }
  }

  /**
   * Reset edit fields to current task values
   */
  resetEditFields(): void {
    if (this.task) {
      this.editTitle = this.task.title;
      this.editDescription = this.task.description;
      this.editCategory = this.task.category;
      this.editDueDate = this.task.dueDate;
      this.editColor = this.task.color;
    }
  }

  /**
   * Toggle edit mode
   */
  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      this.resetEditFields();
    }
  }

  /**
   * Select color
   */
  selectColor(color: string): void {
    this.editColor = color;
  }

  /**
   * Handle date change
   */
  onDateChange(event: any): void {
    this.editDueDate = event.detail.value;
  }

  /**
   * Save changes
   */
  async saveChanges(): Promise<void> {
    if (!this.task || !this.editTitle.trim()) {
      const toast = await this.toastCtrl.create({
        message: 'Title is required',
        duration: 2000,
        color: 'danger',
      });
      await toast.present();
      return;
    }

    this.taskService.updateTask(this.task.id, {
      title: this.editTitle.trim(),
      description: this.editDescription.trim(),
      category: this.editCategory,
      dueDate: this.editDueDate,
      color: this.editColor,
    });

    this.loadTask();
    this.isEditing = false;

    const toast = await this.toastCtrl.create({
      message: 'Task updated successfully! ✅',
      duration: 2000,
      color: 'success',
    });
    await toast.present();
  }

  /**
   * Toggle task completion
   */
  async toggleComplete(): Promise<void> {
    if (!this.task) return;

    this.taskService.toggleComplete(this.task.id);
    this.loadTask();

    const toast = await this.toastCtrl.create({
      message: this.task?.completed
        ? 'Task marked as pending'
        : 'Task completed! 🎉',
      duration: 2000,
      color: this.task?.completed ? 'warning' : 'success',
    });
    await toast.present();
  }

  /**
   * Confirm and delete task
   */
  async deleteTask(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Delete Task',
      message: 'Are you sure you want to delete this task? This cannot be undone.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            if (this.task) {
              this.taskService.deleteTask(this.task.id);

              const toast = await this.toastCtrl.create({
                message: 'Task deleted',
                duration: 2000,
                color: 'danger',
              });
              await toast.present();

              this.router.navigate(['/home']);
            }
          },
        },
      ],
    });

    await alert.present();
  }

  /**
   * Format date for display
   */
  formatDate(dateStr: string | null): string {
    if (!dateStr) return 'No due date';
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }

  /**
   * Format timestamp
   */
  formatTimestamp(dateStr: string): string {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  /**
   * Check if task is overdue
   */
  isOverdue(): boolean {
    if (!this.task?.dueDate || this.task.completed) return false;
    return new Date(this.task.dueDate) < new Date();
  }

  /**
   * Get min date for date picker
   */
  getMinDate(): string {
    return new Date().toISOString();
  }
}
