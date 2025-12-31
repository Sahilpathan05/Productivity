/**
 * Task Categories Enum
 * Defines all available task categories
 */
export enum TaskCategory {
  Personal = 'Personal',
  Work = 'Work',
  Study = 'Study',
  Shopping = 'Shopping',
  Other = 'Other',
}

/**
 * Task Interface
 * Defines the structure of a task item
 */
export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  dueDate: string | null;
  color: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Default colors for task cards
 */
export const TASK_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1', // Blue
  '#96CEB4', // Green
  '#FFEAA7', // Yellow
  '#DDA0DD', // Plum
  '#98D8C8', // Mint
  '#F7DC6F', // Gold
];
