import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'add-task',
    loadComponent: () => import('./pages/add-task/add-task.page').then((m) => m.AddTaskPage),
  },
  {
    path: 'details/:id',
    loadComponent: () => import('./pages/task-details/task-details.page').then((m) => m.TaskDetailsPage),
  },
  {
    path: 'timer',
    loadComponent: () => import('./pages/timer/timer.page').then((m) => m.TimerPage),
  },
  {
    path: 'notes',
    loadComponent: () => import('./pages/notes/notes.page').then((m) => m.NotesPage),
  },
  {
    path: 'note/:id',
    loadComponent: () => import('./pages/note-detail/note-detail.page').then((m) => m.NoteDetailPage),
  },
];
