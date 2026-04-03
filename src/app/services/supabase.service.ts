import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Task } from '../models/task.model';
import { Topic } from '../models/topic.model';
import { Feature } from '../models/feature.model';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  // ── Tasks ────────────────────────────────────────

  async getTasks(): Promise<Task[]> {
    const { data, error } = await this.supabase
      .from('tasks')
      .select('*');

    if (error) {
      console.error('Error fetching tasks from Supabase:', error);
      throw error;
    }
    return data || [];
  }

  async upsertTask(task: Task): Promise<Task> {
    const { data, error } = await this.supabase
      .from('tasks')
      .upsert(task, { onConflict: 'id' })
      .select()
      .single();

    if (error) {
      console.error('Error upserting task to Supabase:', error);
      throw error;
    }
    return data;
  }

  async deleteTask(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting task from Supabase:', error);
      throw error;
    }
  }

  // ── Topics ───────────────────────────────────────

  async getTopics(): Promise<Topic[]> {
    const { data, error } = await this.supabase
      .from('topics')
      .select('*');

    if (error) {
      console.error('Error fetching topics from Supabase:', error);
      throw error;
    }
    return data || [];
  }

  async upsertTopic(topic: Topic): Promise<Topic> {
    const { data, error } = await this.supabase
      .from('topics')
      .upsert(topic, { onConflict: 'id' })
      .select()
      .single();

    if (error) {
      console.error('Error upserting topic to Supabase:', error);
      throw error;
    }
    return data;
  }

  async deleteTopic(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('topics')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting topic from Supabase:', error);
      throw error;
    }
  }

  // ── Features ──────────────────────────────────────

  async getFeatures(): Promise<Feature[]> {
    const { data, error } = await this.supabase
      .from('features')
      .select('*');

    if (error) {
      console.error('Error fetching features from Supabase:', error);
      throw error;
    }
    return data || [];
  }
}
