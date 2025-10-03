'use client';

import { useState, useEffect } from 'react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { UserProfile } from '@/lib/firebase/profiles';

interface OrganizationAwareProfileProps {
  profile: UserProfile;
  userId: string;
  children: (adaptedProfile: UserProfile, completeness: number) => React.ReactNode;
}

interface ProfileVisibilitySettings {
  [organizationId: string]: {
    [fieldName: string]: boolean;
  };
}

export const OrganizationAwareProfile: React.FC<OrganizationAwareProfileProps> = ({
  profile,
  userId,
  children
}) => {
  const { currentOrganization } = useOrganization();
  const [adaptedProfile, setAdaptedProfile] = useState<UserProfile>(profile);
  const [completeness, setCompleteness] = useState(0);

  useEffect(() => {
    if (!currentOrganization) {
      setAdaptedProfile(profile);
      setCompleteness(calculateCompleteness(profile));
      return;
    }

    // Get visibility settings for current organization
    const visibilitySettings = getProfileVisibilitySettings(userId, currentOrganization.id);
    
    // Adapt profile based on visibility settings
    const adapted = adaptProfileForOrganization(profile, visibilitySettings);
    setAdaptedProfile(adapted);
    
    // Calculate completeness for this organization context
    const orgCompleteness = calculateOrganizationCompleteness(adapted, currentOrganization.type);
    setCompleteness(orgCompleteness);
  }, [profile, currentOrganization, userId]);

  return <>{children(adaptedProfile, completeness)}</>;
};

// Get profile visibility settings for organization
const getProfileVisibilitySettings = (userId: string, organizationId: string): Record<string, boolean> => {
  // TODO: Implement actual API call to get visibility settings
  // For now, return default visibility based on organization type
  
  const defaultSettings: Record<string, boolean> = {
    'core.name': true,
    'core.photoUrl': true,
    'core.mainTitle': true,
    'core.mainSkills': true,
    'core.teamIds': true,
    'experience': true,
    'interests': true,
    'personal': false, // Hidden by default
    'achievements': true,
    'projects': true,
    'contact': false, // Hidden by default
  };

  // Mock: Get from localStorage or use defaults
  const storageKey = `profile_visibility_${userId}_${organizationId}`;
  const stored = localStorage.getItem(storageKey);
  
  if (stored) {
    try {
      return { ...defaultSettings, ...JSON.parse(stored) };
    } catch {
      return defaultSettings;
    }
  }
  
  return defaultSettings;
};

// Adapt profile based on visibility settings
const adaptProfileForOrganization = (
  profile: UserProfile, 
  visibilitySettings: Record<string, boolean>
): UserProfile => {
  const adapted = { ...profile };

  // Apply visibility rules
  Object.entries(visibilitySettings).forEach(([fieldPath, isVisible]) => {
    if (!isVisible) {
      const pathParts = fieldPath.split('.');
      let current: any = adapted;
      
      for (let i = 0; i < pathParts.length - 1; i++) {
        if (!current[pathParts[i]]) return;
        current = current[pathParts[i]];
      }
      
      const lastKey = pathParts[pathParts.length - 1];
      if (current && current.hasOwnProperty(lastKey)) {
        delete current[lastKey];
      }
    }
  });

  return adapted;
};

// Calculate profile completeness for organization context
const calculateCompleteness = (profile: UserProfile): number => {
  const fields = [
    profile.core?.name,
    profile.core?.photoUrl,
    profile.core?.mainTitle,
    profile.core?.mainSkills?.length,
    profile.experience?.length,
    profile.interests?.length,
    profile.achievements?.length,
  ];

  const filledFields = fields.filter(field => 
    field !== undefined && field !== null && field !== '' && 
    (Array.isArray(field) ? field.length > 0 : true)
  ).length;

  return Math.round((filledFields / fields.length) * 100);
};

const calculateOrganizationCompleteness = (
  profile: UserProfile, 
  orgType?: string
): number => {
  // Weight fields differently based on organization type
  const weights = getFieldWeights(orgType);
  
  let totalWeight = 0;
  let filledWeight = 0;

  Object.entries(weights).forEach(([fieldPath, weight]) => {
    totalWeight += weight;
    
    const pathParts = fieldPath.split('.');
    let current: any = profile;
    
    for (const part of pathParts) {
      if (!current || !current.hasOwnProperty(part)) {
        current = null;
        break;
      }
      current = current[part];
    }
    
    if (current !== null && current !== undefined && current !== '') {
      if (Array.isArray(current) && current.length > 0) {
        filledWeight += weight;
      } else if (!Array.isArray(current)) {
        filledWeight += weight;
      }
    }
  });

  return totalWeight > 0 ? Math.round((filledWeight / totalWeight) * 100) : 0;
};

const getFieldWeights = (orgType?: string): Record<string, number> => {
  const baseWeights = {
    'core.name': 3,
    'core.photoUrl': 2,
    'core.mainTitle': 3,
    'core.mainSkills': 3,
    'experience': 2,
    'interests': 2,
    'achievements': 1,
  };

  // Adjust weights based on organization type
  switch (orgType) {
    case 'corporate':
      return {
        ...baseWeights,
        'core.mainTitle': 4,
        'experience': 4,
        'core.mainSkills': 4,
        'achievements': 2,
        'interests': 1,
      };
    case 'community':
      return {
        ...baseWeights,
        'interests': 4,
        'core.mainSkills': 3,
        'experience': 2,
        'achievements': 3,
      };
    case 'project':
      return {
        ...baseWeights,
        'core.mainSkills': 5,
        'experience': 3,
        'achievements': 2,
        'interests': 2,
      };
    case 'startup':
      return {
        ...baseWeights,
        'core.mainSkills': 4,
        'experience': 3,
        'achievements': 3,
        'interests': 3,
      };
    default:
      return baseWeights;
  }
};