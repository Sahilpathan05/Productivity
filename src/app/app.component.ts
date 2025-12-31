import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp,
  IonSplitPane,
  IonMenu,
  IonContent,
  IonList,
  IonListHeader,
  IonNote,
  IonMenuToggle,
  IonItem,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonToggle,
  IonFooter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  homeOutline,
  home,
  addCircleOutline,
  addCircle,
  timerOutline,
  timer,
  documentTextOutline,
  documentText,
  moonOutline,
  sunnyOutline,
  checkmarkDoneOutline,
  listOutline,
} from 'ionicons/icons';
import { ThemeService } from './services/theme.service';

/**
 * Root App Component
 * - Sets up side menu navigation
 * - Handles dark mode toggle
 * - Contains ion-router-outlet for page navigation
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    IonApp,
    IonSplitPane,
    IonMenu,
    IonContent,
    IonList,
    IonListHeader,
    IonNote,
    IonMenuToggle,
    IonItem,
    IonIcon,
    IonLabel,
    IonRouterOutlet,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonToggle,
    IonFooter,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  private themeService = inject(ThemeService);

  // Menu navigation items
  public appPages = [
    { title: 'Home', url: '/home', icon: 'home' },
    { title: 'Add Task', url: '/add-task', icon: 'add-circle' },
    { title: 'Focus Timer', url: '/timer', icon: 'timer' },
    { title: 'Notes', url: '/notes', icon: 'document-text' },
  ];

  isDarkMode = false;

  constructor() {
    // Register all required Ionicons
    addIcons({
      homeOutline,
      home,
      addCircleOutline,
      addCircle,
      timerOutline,
      timer,
      documentTextOutline,
      documentText,
      moonOutline,
      sunnyOutline,
      checkmarkDoneOutline,
      listOutline,
    });
  }

  ngOnInit(): void {
    // Load saved theme preference
this.isDarkMode = this.themeService.isDarkMode();
    this.applyTheme();
  }

  /**
   * Toggle between dark and light mode
   */
  toggleDarkMode(event: any): void {
    this.isDarkMode = event.detail.checked;
    this.themeService.setDarkMode(this.isDarkMode);
    this.applyTheme();
  }

  /**
   * Apply theme class to document body
   */
  private applyTheme(): void {
    document.body.classList.toggle('dark', this.isDarkMode);
  }
}
