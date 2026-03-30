import { render, screen } from '@testing-library/angular';
import { AvatarComponent } from './avatar';
import { AvatarStackComponent } from './avatar-stack';
import { TeamMember } from '../../models/team.model';

const MEMBERS: TeamMember[] = [
  { id: '1', name: 'JesúsC', shortName: 'JC', role: 'TL' },
  { id: '2', name: 'JesúsG', shortName: 'JG', role: 'Dev' },
  { id: '3', name: 'Matías', shortName: 'MA', role: 'QA' },
  { id: '4', name: 'Javiera', shortName: 'JA', role: 'QA' },
];

describe('AvatarComponent', () => {
  it('should render initials', async () => {
    await render(AvatarComponent, {
      inputs: { shortName: 'JC', role: 'TL', label: 'JesúsC' },
    });
    expect(screen.getByText('JC')).toBeInTheDocument();
  });

  it('should set aria-label from label input', async () => {
    await render(AvatarComponent, {
      inputs: { shortName: 'JC', role: 'TL', label: 'JesúsC' },
    });
    expect(screen.getByLabelText('JesúsC')).toBeInTheDocument();
  });

  it('should apply indigo style for TL role', async () => {
    await render(AvatarComponent, {
      inputs: { shortName: 'JC', role: 'TL', label: 'JesúsC' },
    });
    const el = screen.getByText('JC');
    expect(el.style.color).toBe('rgb(186, 195, 255)');
  });

  it('should apply amber style for Dev role', async () => {
    await render(AvatarComponent, {
      inputs: { shortName: 'JG', role: 'Dev', label: 'JesúsG' },
    });
    const el = screen.getByText('JG');
    expect(el.style.color).toBe('rgb(255, 183, 132)');
  });

  it('should apply mint style for QA role', async () => {
    await render(AvatarComponent, {
      inputs: { shortName: 'MA', role: 'QA', label: 'Matías' },
    });
    const el = screen.getByText('MA');
    expect(el.style.color).toBe('rgb(134, 239, 172)');
  });

  it('should use the provided size', async () => {
    await render(AvatarComponent, {
      inputs: { shortName: 'JC', role: 'TL', label: 'J', size: 40 },
    });
    const el = screen.getByText('JC');
    expect(el.style.width).toBe('40px');
    expect(el.style.height).toBe('40px');
  });
});

describe('AvatarStackComponent', () => {
  it('should render visible avatars up to max (default 3)', async () => {
    await render(AvatarStackComponent, {
      inputs: { members: MEMBERS },
    });
    // 3 avatars + 1 overflow badge
    expect(screen.getByText('JC')).toBeInTheDocument();
    expect(screen.getByText('JG')).toBeInTheDocument();
    expect(screen.getByText('MA')).toBeInTheDocument();
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('should not show overflow badge when members <= max', async () => {
    await render(AvatarStackComponent, {
      inputs: { members: MEMBERS.slice(0, 2) },
    });
    expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument();
  });

  it('should respect custom max input', async () => {
    await render(AvatarStackComponent, {
      inputs: { members: MEMBERS, max: 2 },
    });
    expect(screen.getByText('+2')).toBeInTheDocument();
  });
});
