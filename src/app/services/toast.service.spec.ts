import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';
import { render, screen, fireEvent } from '@testing-library/angular';
import { ConfirmToastComponent } from '../components/confirm-toast/confirm-toast';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    service = TestBed.inject(ToastService);
    // Clear any leftover toasts
    service.toasts.set([]);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add a toast on show()', () => {
    service.show('Hola', 'success');
    expect(service.toasts()).toHaveLength(1);
    expect(service.toasts()[0].message).toBe('Hola');
    expect(service.toasts()[0].type).toBe('success');
  });

  it('should add toasts via shorthand methods', () => {
    service.success('ok');
    service.info('info');
    service.warning('warn');
    service.error('err');
    const types = service.toasts().map((t) => t.type);
    expect(types).toEqual(['success', 'info', 'warning', 'error']);
  });

  it('should dismiss a toast by ID', () => {
    const id = service.show('Temp', 'info');
    service.dismiss(id);
    expect(service.toasts()).toHaveLength(0);
  });

  it('should auto-dismiss after duration', async () => {
    vi.useFakeTimers();
    service.show('Auto dismiss', 'success', 500);
    expect(service.toasts()).toHaveLength(1);
    vi.advanceTimersByTime(500);
    expect(service.toasts()).toHaveLength(0);
    vi.useRealTimers();
  });

  it('should return correct icon for each type', () => {
    expect(ToastService.iconFor('success')).toBe('check_circle');
    expect(ToastService.iconFor('info')).toBe('info');
    expect(ToastService.iconFor('warning')).toBe('warning');
    expect(ToastService.iconFor('error')).toBe('error');
  });
});

describe('ConfirmToastComponent', () => {
  it('should render active toasts', async () => {
    const { detectChanges } = await render(ConfirmToastComponent);
    const service = TestBed.inject(ToastService);
    service.toasts.set([]);
    service.show('Tarea creada', 'success');
    detectChanges();
    expect(screen.getByText('Tarea creada')).toBeInTheDocument();
  });

  it('should dismiss toast when close button is clicked', async () => {
    const { detectChanges } = await render(ConfirmToastComponent);
    const service = TestBed.inject(ToastService);
    service.toasts.set([]);
    service.show('Dismiss me', 'info');
    detectChanges();
    fireEvent.click(screen.getByLabelText('Cerrar notificación'));
    detectChanges();
    expect(screen.queryByText('Dismiss me')).not.toBeInTheDocument();
  });
});
