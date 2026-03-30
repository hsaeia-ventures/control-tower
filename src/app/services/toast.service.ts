import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

const ICONS: Record<ToastType, string> = {
  success: 'check_circle',
  info: 'info',
  warning: 'warning',
  error: 'error',
};

const TEXT_COLOR: Record<ToastType, string> = {
  success: '#86efac',
  info: '#bac3ff',
  warning: '#ffb784',
  error: '#ffb4ab',
};

/**
 * Lightweight service for showing ephemeral toasts.
 * Toasts auto-dismiss after `duration` ms (default 3 000).
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);

  /** Show a toast. Returns the generated ID. */
  show(message: string, type: ToastType = 'info', duration = 3000): string {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.toasts.update((list) => [...list, { id, message, type }]);
    setTimeout(() => this.dismiss(id), duration);
    return id;
  }

  success(message: string, duration?: number): string {
    return this.show(message, 'success', duration);
  }

  info(message: string, duration?: number): string {
    return this.show(message, 'info', duration);
  }

  warning(message: string, duration?: number): string {
    return this.show(message, 'warning', duration);
  }

  error(message: string, duration?: number): string {
    return this.show(message, 'error', duration);
  }

  dismiss(id: string): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  /** Expose icon and color helpers for components. */
  static iconFor(type: ToastType): string { return ICONS[type]; }
  static colorFor(type: ToastType): string { return TEXT_COLOR[type]; }
}
