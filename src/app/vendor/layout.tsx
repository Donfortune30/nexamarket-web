import type { ReactNode } from 'react';
import WorkspaceShell from '../components/workspace-shell';

export default function VendorWorkspaceLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell role="vendor" title="Seller workspace">{children}</WorkspaceShell>;
}
