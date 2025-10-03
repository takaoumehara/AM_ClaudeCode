'use client';

import { OrganizationSwitcher } from '@/components/organization/OrganizationSwitcher';
import { useOrganization } from '@/contexts/OrganizationContext';

export const MobileOrganizationBar: React.FC = () => {
  const { currentOrganization, organizations } = useOrganization();

  if (!currentOrganization || organizations.length <= 1) {
    return null;
  }

  return (
    <div className="lg:hidden bg-white border-b border-gray-200">
      <OrganizationSwitcher isMobile={true} />
    </div>
  );
};