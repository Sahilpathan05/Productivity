import { Component, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonMenuButton,
  IonIcon,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonChip,
  IonLabel,
  IonProgressBar,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  playOutline,
  pauseOutline,
  refreshOutline,
  timerOutline,
  notificationsOutline,
  leafOutline,
  cafeOutline,
  rocketOutline,
  moonOutline,
} from 'ionicons/icons';
import { NotificationService } from '../../services/notification.service';

// Timer presets in minutes
interface TimerPreset {
  label: string;
  minutes: number;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-timer',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonButtons,
    IonMenuButton,
    IonIcon,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonChip,
    IonLabel,
    IonProgressBar,
  ],
  templateUrl: './timer.page.html',
  styleUrls: ['./timer.page.scss'],
})
export class TimerPage implements OnDestroy {
  private notificationService = inject(NotificationService);
  private toastCtrl = inject(ToastController);

  // Timer presets
  presets: TimerPreset[] = [
    { label: 'Quick', minutes: 5, icon: 'cafe-outline', color: 'tertiary' },
    { label: 'Short', minutes: 15, icon: 'leaf-outline', color: 'success' },
    { label: 'Pomodoro', minutes: 25, icon: 'timer-outline', color: 'primary' },
    { label: 'Deep', minutes: 45, icon: 'rocket-outline', color: 'warning' },
  ];

  // Timer state
  selectedPreset: TimerPreset = this.presets[2]; // Default to Pomodoro
  totalSeconds = 25 * 60;
  remainingSeconds = 25 * 60;
  isRunning = false;
  isPaused = false;
  timerInterval: any = null;

  // Stats
  sessionsCompleted = 0;
  totalFocusMinutes = 0;

  constructor() {
    addIcons({
      playOutline,
      pauseOutline,
      refreshOutline,
      timerOutline,
      notificationsOutline,
      leafOutline,
      cafeOutline,
      rocketOutline,
      moonOutline,
    });

    this.loadStats();
  }

  ngOnDestroy(): void {
    // Clean up timer when leaving page
    this.clearTimer();
  }

  /**
   * Load saved stats from localStorage
   */
  loadStats(): void {
    const stats = localStorage.getItem('timer-stats');
    if (stats) {
      const parsed = JSON.parse(stats);
      this.sessionsCompleted = parsed.sessionsCompleted || 0;
      this.totalFocusMinutes = parsed.totalFocusMinutes || 0;
    }
  }

  /**
   * Save stats to localStorage
   */
  saveStats(): void {
    localStorage.setItem(
      'timer-stats',
      JSON.stringify({
        sessionsCompleted: this.sessionsCompleted,
        totalFocusMinutes: this.totalFocusMinutes,
      })
    );
  }

  /**
   * Select a timer preset
   */
  selectPreset(preset: TimerPreset): void {
    // Don't allow changing while running
    if (this.isRunning) return;

    this.selectedPreset = preset;
    this.totalSeconds = preset.minutes * 60;
    this.remainingSeconds = this.totalSeconds;
    this.isPaused = false;
  }

  /**
   * Start or resume the timer
   */
  startTimer(): void {
    if (this.isRunning && !this.isPaused) return;

    this.isRunning = true;
    this.isPaused = false;

    this.timerInterval = setInterval(() => {
      if (this.remainingSeconds > 0) {
        this.remainingSeconds--;
      } else {
        this.timerComplete();
      }
    }, 1000);
  }

  /**
   * Pause the timer
   */
  pauseTimer(): void {
    this.isPaused = true;
    this.clearTimer();
  }

  /**
   * Reset the timer
   */
  resetTimer(): void {
    this.clearTimer();
    this.isRunning = false;
    this.isPaused = false;
    this.remainingSeconds = this.totalSeconds;
  }

  /**
   * Clear the timer interval
   */
  private clearTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  /**
   * Handle timer completion
   */
  private async timerComplete(): Promise<void> {
    this.clearTimer();
    this.isRunning = false;
    this.isPaused = false;

    // Update stats
    this.sessionsCompleted++;
    this.totalFocusMinutes += this.selectedPreset.minutes;
    this.saveStats();

    // Send notification
    await this.notificationService.sendTimerCompleteNotification();

    // Show toast
    const toast = await this.toastCtrl.create({
      message: `🎉 Great work! ${this.selectedPreset.label} session complete!`,
      duration: 5000,
      position: 'top',
      color: 'success',
      buttons: [
        {
          text: 'Restart',
          handler: () => {
            this.resetTimer();
            this.startTimer();
          },
        },
      ],
    });
    await toast.present();

    // Reset for next session
    this.remainingSeconds = this.totalSeconds;
  }

  /**
   * Get progress percentage (0-1)
   */
  getProgress(): number {
    return 1 - this.remainingSeconds / this.totalSeconds;
  }

  /**
   * Get circular progress for SVG
   */
  getCircleProgress(): number {
    const circumference = 2 * Math.PI * 120; // radius = 120
    return circumference * (1 - this.getProgress());
  }

  /**
   * Format seconds as MM:SS
   */
  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Get status text
   */
  getStatusText(): string {
    if (!this.isRunning && !this.isPaused && this.remainingSeconds === this.totalSeconds) {
      return 'Ready to focus';
    }
    if (this.isRunning && !this.isPaused) {
      return 'Stay focused...';
    }
    if (this.isPaused) {
      return 'Paused';
    }
    return 'Timer complete!';
  }

  /**
   * Reset all stats
   */
  async resetStats(): Promise<void> {
    this.sessionsCompleted = 0;
    this.totalFocusMinutes = 0;
    this.saveStats();

    const toast = await this.toastCtrl.create({
      message: 'Stats reset',
      duration: 2000,
      color: 'medium',
    });
    await toast.present();
  }
}
