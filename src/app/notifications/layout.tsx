import type { ReactNode } from 'react';
import WorkspaceShell from '../components/workspace-shell';

export default function CustomerNotificationsLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell role="customer" title="Notifications">{children}</WorkspaceShell>;
}
