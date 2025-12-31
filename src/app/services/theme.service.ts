import { Injectable } from '@angular/core';

const THEME_KEY = 'dark-mode';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {

  // 🔍 Check dark mode
  isDarkMode(): boolean {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved !== null) {
      return saved === 'true';
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  }

  // 🔁 Toggle theme
  toggleTheme(): void {
    const isDark = !this.isDarkMode();
    this.setDarkMode(isDark);
  }

  // 💾 Save + apply theme
  setDarkMode(isDark: boolean): void {
    localStorage.setItem(THEME_KEY, String(isDark));
    document.body.classList.toggle('dark', isDark);
  }
}
