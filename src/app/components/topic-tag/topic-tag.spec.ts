import { render, screen } from '@testing-library/angular';
import { TopicTagComponent } from './topic-tag';
import { Topic } from '../../models/topic.model';

const topic: Topic = { id: 't1', name: 'Gestión de errores', icon: 'bug_report', color: '#ef4444' };

describe('TopicTagComponent', () => {
  it('should render the topic name', async () => {
    await render(TopicTagComponent, { inputs: { topic } });
    expect(screen.getByText('Gestión de errores')).toBeInTheDocument();
  });

  it('should render the topic icon when provided', async () => {
    await render(TopicTagComponent, { inputs: { topic } });
    expect(screen.getByText('bug_report')).toBeInTheDocument();
  });

  it('should not render icon span when topic has no icon', async () => {
    const noIcon: Topic = { id: 't2', name: 'Sin icono' };
    await render(TopicTagComponent, { inputs: { topic: noIcon } });
    expect(screen.queryByText('bug_report')).not.toBeInTheDocument();
  });
});
