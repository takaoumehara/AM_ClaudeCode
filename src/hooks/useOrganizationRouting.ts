'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useOrganization } from '@/contexts/OrganizationContext';

export const useOrganizationRouting = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentOrganization, organizations, setCurrentOrganization } = useOrganization();

  // Update URL when organization changes
  useEffect(() => {
    if (currentOrganization && typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('org', currentOrganization.id);
      
      // Update URL without triggering navigation
      window.history.replaceState(null, '', url.toString());
    }
  }, [currentOrganization]);

  // Handle organization from URL on mount
  useEffect(() => {
    const orgIdFromUrl = searchParams.get('org');
    
    if (orgIdFromUrl && organizations.length > 0) {
      const orgFromUrl = organizations.find(org => org.id === orgIdFromUrl);
      
      if (orgFromUrl && orgFromUrl.id !== currentOrganization?.id) {
        setCurrentOrganization(orgFromUrl);
      }
    }
  }, [organizations, searchParams, currentOrganization, setCurrentOrganization]);

  return {
    currentOrganization,
    organizations
  };
};