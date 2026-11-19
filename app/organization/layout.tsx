import { PortalShell } from '@/components/backend/PortalShell';
export default function Layout({ children }: { children: React.ReactNode }) { return <PortalShell portal='organization'>{children}</PortalShell>; }
