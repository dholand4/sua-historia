import type { ReactNode } from 'react';
import type { IGameSession } from '@storyforge/shared';

export interface IAppShellGlobalProps {
  title: string;
  eyebrow?: string;
  actions?: ReactNode;
  headerExtra?: ReactNode;
  recentSessions?: IGameSession[];
  activeSessionId?: string;
  hideSidebar?: boolean;
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
}

export interface ISidebarStateProps {
  $isOpen: boolean;
  $collapsed?: boolean;
  $alwaysDrawer?: boolean;
}
