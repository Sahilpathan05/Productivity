import { Injectable } from '@angular/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

/**
 * NotificationService
 * Handles local notifications for timer completion and task reminders
 */
@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private isNative = Capacitor.isNativePlatform();

  constructor() {
    this.initializeNotifications();
  }

  /**
   * Initialize notification permissions
   */
  private async initializeNotifications(): Promise<void> {
    if (!this.isNative) {
      // Request browser notification permission as fallback
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
      }
      return;
    }

    try {
      const permission = await LocalNotifications.requestPermissions();
      console.log('Notification permission:', permission.display);
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
    }
  }

  /**
   * Schedule a local notification
   * Uses 2-second minimum delay to avoid instant firing bug
   */
  async scheduleNotification(
    title: string,
    body: string,
    delaySeconds: number = 2
  ): Promise<void> {
    // Ensure minimum delay to prevent instant firing
    const safeDelay = Math.max(delaySeconds, 2);
    const scheduledTime = new Date(Date.now() + safeDelay * 1000);

    if (this.isNative) {
      try {
        await LocalNotifications.schedule({
          notifications: [
            {
              title,
              body,
              id: Date.now(),
              schedule: { at: scheduledTime },
              sound: undefined,
              attachments: undefined,
              actionTypeId: '',
              extra: null,
            },
          ],
        });
      } catch (error) {
        console.error('Error scheduling notification:', error);
      }
    } else {
      // Browser fallback using Web Notifications API
      if ('Notification' in window && Notification.permission === 'granted') {
        setTimeout(() => {
          new Notification(title, { body });
        }, safeDelay * 1000);
      }
    }
  }

  /**
   * Send immediate notification (with safe 2-second delay)
   */
  async sendTimerCompleteNotification(): Promise<void> {
    await this.scheduleNotification(
      '⏰ Timer Complete!',
      'Your focus session has ended. Great work!',
      2
    );
  }

  /**
   * Schedule task reminder notification
   */
  async scheduleTaskReminder(
    taskTitle: string,
    dueDate: Date
  ): Promise<void> {
    const now = new Date();
    const delayMs = dueDate.getTime() - now.getTime();

    if (delayMs > 0) {
      const delaySeconds = Math.floor(delayMs / 1000);
      await this.scheduleNotification(
        '📋 Task Reminder',
        `"${taskTitle}" is due now!`,
        delaySeconds
      );
    }
  }
}
