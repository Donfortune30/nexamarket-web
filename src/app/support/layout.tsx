import type { ReactNode } from 'react';
import WorkspaceShell from '../components/workspace-shell';

export default function CustomerSupportLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell role="customer" title="Customer support">{children}</WorkspaceShell>;
}
