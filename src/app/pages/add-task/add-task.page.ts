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
  IonNote,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  saveOutline,
  colorPaletteOutline,
  calendarOutline,
  folderOutline,
  documentTextOutline,
  textOutline,
  checkmarkOutline,
} from 'ionicons/icons';
import { TaskService } from '../../services/task.service';
import { TaskCategory, TASK_COLORS } from '../../interfaces/task.interface';

@Component({
  selector: 'app-add-task',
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
    IonNote,
  ],
  templateUrl: './add-task.page.html',
  styleUrls: ['./add-task.page.scss'],
})
export class AddTaskPage implements OnInit {
  private taskService = inject(TaskService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastCtrl = inject(ToastController);

  // Form data
  title = '';
  description = '';
  category: TaskCategory = TaskCategory.Personal;
  dueDate: string | null = null;
  selectedColor: string;

  // Options
  categories = Object.values(TaskCategory);
  colors = TASK_COLORS;

  // Edit mode
  isEditMode = false;
  editTaskId: string | null = null;

  constructor() {
    addIcons({
      saveOutline,
      colorPaletteOutline,
      calendarOutline,
      folderOutline,
      documentTextOutline,
      textOutline,
      checkmarkOutline,
    });

    this.selectedColor = this.taskService.getRandomColor();
  }

  ngOnInit(): void {
    const taskId = this.route.snapshot.queryParamMap.get('edit');
    if (taskId) {
      this.loadTaskForEdit(taskId);
    }
  }

  loadTaskForEdit(taskId: string): void {
    const task = this.taskService.getTaskById(taskId);
    if (!task) return;

    this.isEditMode = true;
    this.editTaskId = taskId;
    this.title = task.title;
    this.description = task.description;
    this.category = task.category;
    this.dueDate = task.dueDate; // already YYYY-MM-DD
    this.selectedColor = task.color;
  }

  selectColor(color: string): void {
    this.selectedColor = color;
  }

  /**
   * IMPORTANT: normalize datetime value (ANDROID SAFE)
   */
  onDateChange(event: any): void {
    const value = event.detail.value;
    this.dueDate = value ? value.split('T')[0] : null;
  }

  clearDate(): void {
    this.dueDate = null;
  }

  async saveTask(): Promise<void> {
    if (!this.title.trim()) {
      const toast = await this.toastCtrl.create({
        message: 'Please enter a task title',
        duration: 2000,
        position: 'bottom',
        color: 'danger',
      });
      await toast.present();
      return;
    }

    const taskData = {
      title: this.title.trim(),
      description: this.description.trim(),
      category: this.category,
      dueDate: this.dueDate, // YYYY-MM-DD
      color: this.selectedColor,
      completed: false,
    };

    if (this.isEditMode && this.editTaskId) {
      this.taskService.updateTask(this.editTaskId, taskData);
    } else {
      this.taskService.addTask(taskData);
    }

    const toast = await this.toastCtrl.create({
      message: this.isEditMode
        ? 'Task updated successfully! ✅'
        : 'Task created successfully! 🎉',
      duration: 2000,
      position: 'bottom',
      color: 'success',
    });
    await toast.present();

    this.router.navigate(['/home']);
  }

  /**
   * ANDROID-SAFE MIN DATE (NO UTC)
   */
  getMinDate(): string {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  formatDisplayDate(dateStr: string | null): string {
    if (!dateStr) return 'Select due date';

    const date = new Date(`${dateStr}T00:00:00`);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
}
