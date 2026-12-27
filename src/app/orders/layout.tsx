import type { ReactNode } from 'react';
import WorkspaceShell from '../components/workspace-shell';

export default function CustomerOrdersLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell role="customer" title="Customer orders">{children}</WorkspaceShell>;
}
