import { Injectable, signal, computed } from '@angular/core';
import { Task, TaskCategory, TASK_COLORS } from '../interfaces/task.interface';

const STORAGE_KEY = 'productivity-tasks';

/**
 * TaskService
 * Handles all CRUD operations for tasks with localStorage persistence
 */
@Injectable({
  providedIn: 'root',
})
export class TaskService {
  // Reactive signal for tasks list
  private tasksSignal = signal<Task[]>([]);

  // Computed values for filtering
  tasks = computed(() => this.tasksSignal());
  completedTasks = computed(() => this.tasksSignal().filter((t) => t.completed));
  pendingTasks = computed(() => this.tasksSignal().filter((t) => !t.completed));

  constructor() {
    this.loadTasks();
  }

  /**
   * Load tasks from localStorage
   */
  private loadTasks(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Task[];
        this.tasksSignal.set(parsed);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
      this.tasksSignal.set([]);
    }
  }

  /**
   * Save tasks to localStorage
   */
  private saveTasks(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tasksSignal()));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get all tasks
   */
  getAllTasks(): Task[] {
    return this.tasksSignal();
  }

  /**
   * Get task by ID
   */
  getTaskById(id: string): Task | undefined {
    return this.tasksSignal().find((t) => t.id === id);
  }

  /**
   * Add new task
   */
  addTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const now = new Date().toISOString();
    const newTask: Task = {
      ...taskData,
      id: this.generateId(),
      createdAt: now,
      updatedAt: now,
    };

    this.tasksSignal.update((tasks) => [...tasks, newTask]);
    this.saveTasks();
    return newTask;
  }

  /**
   * Update existing task
   */
  updateTask(id: string, updates: Partial<Task>): Task | null {
    const index = this.tasksSignal().findIndex((t) => t.id === id);
    if (index === -1) return null;

    const updatedTask: Task = {
      ...this.tasksSignal()[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.tasksSignal.update((tasks) => {
      const newTasks = [...tasks];
      newTasks[index] = updatedTask;
      return newTasks;
    });

    this.saveTasks();
    return updatedTask;
  }

  /**
   * Delete task
   */
  deleteTask(id: string): boolean {
    const initialLength = this.tasksSignal().length;
    this.tasksSignal.update((tasks) => tasks.filter((t) => t.id !== id));

    if (this.tasksSignal().length < initialLength) {
      this.saveTasks();
      return true;
    }
    return false;
  }

  /**
   * Toggle task completion status
   */
  toggleComplete(id: string): Task | null {
    const task = this.getTaskById(id);
    if (!task) return null;
    return this.updateTask(id, { completed: !task.completed });
  }

  /**
   * Search tasks by title or description
   */
  searchTasks(query: string): Task[] {
    const lowerQuery = query.toLowerCase().trim();
    if (!lowerQuery) return this.tasksSignal();

    return this.tasksSignal().filter(
      (t) =>
        t.title.toLowerCase().includes(lowerQuery) ||
        t.description.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filter tasks by category
   */
  filterByCategory(category: TaskCategory | 'All'): Task[] {
    if (category === 'All') return this.tasksSignal();
    return this.tasksSignal().filter((t) => t.category === category);
  }

  /**
   * Export tasks as JSON string
   */
  exportTasks(): string {
    return JSON.stringify(this.tasksSignal(), null, 2);
  }

  /**
   * Get random color from predefined colors
   */
  getRandomColor(): string {
    return TASK_COLORS[Math.floor(Math.random() * TASK_COLORS.length)];
  }

  /**
   * Get all categories
   */
  getCategories(): TaskCategory[] {
    return Object.values(TaskCategory);
  }
}
