import type { ReactNode } from 'react';
import WorkspaceShell from '../components/workspace-shell';

export default function CustomerWishlistLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell role="customer" title="Saved items">{children}</WorkspaceShell>;
}
