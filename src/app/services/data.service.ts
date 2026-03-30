import { inject, Injectable } from '@angular/core';
import { TaskService } from './task.service';
import { TopicService } from './topic.service';
import { ToastService } from './toast.service';
import { StorageService } from './storage.service';
import { Task } from '../models/task.model';
import { Topic } from '../models/topic.model';

/** Shape of an exported JSON backup. */
export interface DataExport {
  version: 1;
  exportedAt: string;
  tasks: Task[];
  topics: Topic[];
}

/**
 * Service for exporting and importing task + topic data as JSON.
 * Useful for manual backups and restoring state.
 */
@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly taskService = inject(TaskService);
  private readonly topicService = inject(TopicService);
  private readonly storage = inject(StorageService);
  private readonly toastService = inject(ToastService);

  /** Export all tasks and topics as a DataExport object. */
  buildExport(): DataExport {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      tasks: this.taskService.tasks(),
      topics: this.topicService.topics(),
    };
  }

  /** Download the export as a JSON file. */
  downloadJson(): void {
    const data = this.buildExport();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `task-control-tower-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.toastService.success('Datos exportados correctamente');
  }

  /**
   * Import data from a JSON string.
   * Replaces all current tasks and topics with the imported ones.
   */
  async importJson(jsonString: string): Promise<boolean> {
    try {
      const data = JSON.parse(jsonString) as DataExport;

      if (!data.version || !Array.isArray(data.tasks) || !Array.isArray(data.topics)) {
        this.toastService.error('Formato de archivo inválido');
        return false;
      }

      // Clear and replace tasks
      await this.storage.clear('tasks');
      await this.storage.putMany('tasks', data.tasks);
      this.taskService.tasks.set(data.tasks);

      // Clear and replace topics
      await this.storage.clear('topics');
      await this.storage.putMany('topics', data.topics);
      this.topicService.topics.set(data.topics);

      this.toastService.success(`Importados: ${data.tasks.length} tareas, ${data.topics.length} tópicos`);
      return true;
    } catch {
      this.toastService.error('Error al importar datos. Verifica el archivo.');
      return false;
    }
  }

  /** Open a file picker and import the selected JSON file. */
  openFilePicker(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const text = await file.text();
      await this.importJson(text);
    };
    input.click();
  }
}
