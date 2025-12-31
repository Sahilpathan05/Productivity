import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonIcon,
  IonFab,
  IonFabButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonChip,
  IonBadge,
  IonRefresher,
  IonRefresherContent,
  IonMenuButton,
  ToastController,
  ActionSheetController,
  AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  checkmarkCircleOutline,
  checkmarkCircle,
  ellipsisVerticalOutline,
  trashOutline,
  createOutline,
  calendarOutline,
  timeOutline,
  filterOutline,
  sunnyOutline,
  moonOutline,
  downloadOutline,
  searchOutline,
} from 'ionicons/icons';
import { TaskService } from '../../services/task.service';
import { ThemeService } from '../../services/theme.service';
import { Task, TaskCategory } from '../../interfaces/task.interface';

@Component({
  selector: 'app-home',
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
    IonIcon,
    IonFab,
    IonFabButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonChip,
    IonBadge,
    IonRefresher,
    IonRefresherContent,
    IonMenuButton,
  ],
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {
  private taskService = inject(TaskService);
  private themeService = inject(ThemeService);
  private router = inject(Router);
  private toastCtrl = inject(ToastController);
  private actionSheetCtrl = inject(ActionSheetController);
  private alertCtrl = inject(AlertController);

  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  searchQuery = '';
  selectedCategory: string = 'all';
  categories: string[] = ['all', ...Object.values(TaskCategory)];

  constructor() {
    addIcons({
      addOutline,
      checkmarkCircleOutline,
      checkmarkCircle,
      ellipsisVerticalOutline,
      trashOutline,
      createOutline,
      calendarOutline,
      timeOutline,
      filterOutline,
      sunnyOutline,
      moonOutline,
      downloadOutline,
      searchOutline,
    });
  }

  ngOnInit(): void {
    this.loadTasks();
  }

  ionViewWillEnter(): void {
    this.loadTasks();
  }

  /**
   * Load all tasks from service
   */
  loadTasks(): void {
    this.tasks = this.taskService.getAllTasks();
    this.applyFilters();
  }

  /**
   * Apply search and category filters
   */
  applyFilters(): void {
    let result = [...this.tasks];

    // Filter by category
    if (this.selectedCategory !== 'all') {
      result = result.filter((task) => task.category === this.selectedCategory);
    }

    // Filter by search query
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          task.description.toLowerCase().includes(query)
      );
    }

    // Sort: incomplete first, then by due date
    result.sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return 0;
    });

    this.filteredTasks = result;
  }

  /**
   * Handle search input
   */
  onSearch(event: any): void {
    this.searchQuery = event.detail.value || '';
    this.applyFilters();
  }

  /**
   * Handle category filter change
   */
  onCategoryChange(event: any): void {
    this.selectedCategory = event.detail.value;
    this.applyFilters();
  }

  /**
   * Handle pull-to-refresh
   */
  handleRefresh(event: any): void {
    this.loadTasks();
    setTimeout(() => {
      event.target.complete();
    }, 500);
  }

  /**
   * Navigate to add task page
   */
  addTask(): void {
    this.router.navigate(['/add-task']);
  }

  /**
   * Navigate to task details
   */
  openTask(task: Task): void {
    this.router.navigate(['/task', task.id]);
  }

  /**
   * Show action sheet for task options
   */
  async showTaskOptions(event: Event, task: Task): Promise<void> {
    event.stopPropagation();

    const actionSheet = await this.actionSheetCtrl.create({
      header: task.title,
      buttons: [
        {
          text: task.completed ? 'Mark as Pending' : 'Mark as Done',
          icon: task.completed ? 'checkmark-circle-outline' : 'checkmark-circle',
          handler: () => {
            this.toggleTaskComplete(task);
          },
        },
        {
          text: 'Edit',
          icon: 'create-outline',
          handler: () => {
            this.router.navigate(['/add-task'], {
              queryParams: { edit: task.id },
            });
          },
        },
        {
          text: 'Delete',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.confirmDeleteTask(task);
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
   * Toggle task completion status
   */
  async toggleTaskComplete(task: Task): Promise<void> {
    this.taskService.toggleComplete(task.id);
    this.loadTasks();

    const toast = await this.toastCtrl.create({
      message: task.completed ? 'Task marked as pending' : 'Task completed! 🎉',
      duration: 2000,
      position: 'bottom',
      color: task.completed ? 'warning' : 'success',
    });
    await toast.present();
  }

  /**
   * Confirm task deletion
   */
  async confirmDeleteTask(task: Task): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Delete Task',
      message: `Are you sure you want to delete "${task.title}"?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            this.taskService.deleteTask(task.id);
            this.loadTasks();

            const toast = await this.toastCtrl.create({
              message: 'Task deleted',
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
   * Toggle dark mode
   */
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  /**
   * Check if dark mode is enabled
   */
  isDarkMode(): boolean {
return this.themeService.isDarkMode();
  }

  /**
   * Export tasks as JSON
   */
  async exportTasks(): Promise<void> {
    const json = this.taskService.exportTasks();

    try {
      await navigator.clipboard.writeText(json);
      const toast = await this.toastCtrl.create({
        message: 'Tasks copied to clipboard! 📋',
        duration: 2000,
        color: 'success',
      });
      await toast.present();
    } catch (error) {
      const toast = await this.toastCtrl.create({
        message: 'Failed to export tasks',
        duration: 2000,
        color: 'danger',
      });
      await toast.present();
    }
  }

  /**
   * Get count of completed tasks
   */
  getCompletedCount(): number {
    return this.tasks.filter((t) => t.completed).length;
  }

  /**
   * Get count of pending tasks
   */
  getPendingCount(): number {
    return this.tasks.filter((t) => !t.completed).length;
  }

  /**
   * Format date for display
   */
  formatDate(dateStr: string | null): string {
    if (!dateStr) return 'No due date';
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  }

  /**
   * Check if task is overdue
   */
  isOverdue(task: Task): boolean {
    if (!task.dueDate || task.completed) return false;
    return new Date(task.dueDate) < new Date();
  }

  /**
   * Get category color
   */
  getCategoryColor(category: TaskCategory): string {
    const colors: Record<TaskCategory, string> = {
      [TaskCategory.Personal]: 'primary',
      [TaskCategory.Work]: 'tertiary',
      [TaskCategory.Study]: 'secondary',
      [TaskCategory.Shopping]: 'success',
      [TaskCategory.Other]: 'medium',
    };
    return colors[category] || 'medium';
  }
}
