import { UserProfile } from '@/lib/firebase/profiles';

export interface VisibilityContext {
  viewerUserId?: string;
  organizationId?: string;
  isOwnProfile: boolean;
  viewerRole?: 'admin' | 'member' | 'guest';
}

export interface VisibilityResult {
  visibleProfile: UserProfile;
  sectionVisibility: { [key: string]: boolean };
  reasons: { [key: string]: string };
}

export const applyVisibilityRules = (
  profile: UserProfile,
  context: VisibilityContext
): VisibilityResult => {
  // If it's the user's own profile, show everything
  if (context.isOwnProfile) {
    return {
      visibleProfile: profile,
      sectionVisibility: {
        name: true,
        photo: true,
        title: true,
        skills: true,
        experience: true,
        projects: true,
        interests: true,
        contact: true,
        personal: true,
        all: true
      },
      reasons: {}
    };
  }

  // Default visibility settings - these would typically come from the user's privacy settings
  const defaultVisibility = {
    name: true,        // Name is always visible
    photo: true,       // Photo is usually visible
    title: true,       // Title is usually visible
    skills: true,      // Skills are usually public in professional contexts
    experience: true,  // Teams/experience is usually visible to organization members
    projects: true,    // Projects are usually visible
    interests: false,  // Personal interests are private by default
    contact: false,    // Contact info is private by default
    personal: false    // Personal details are private by default
  };

  // Get user's per-organization visibility settings
  const orgVisibilitySettings = profile.personal?.visibility?.[context.organizationId || ''] || {};

  const sectionVisibility: { [key: string]: boolean } = {};
  const reasons: { [key: string]: string } = {};

  // Apply visibility for each field
  const fields = ['name', 'photo', 'title', 'skills', 'experience', 'projects', 'interests', 'contact', 'personal'];

  fields.forEach(field => {
    // Check if there's a specific setting for this field in this organization
    if (orgVisibilitySettings[field] !== undefined) {
      sectionVisibility[field] = orgVisibilitySettings[field];
    } else {
      // Fall back to default visibility
      sectionVisibility[field] = defaultVisibility[field as keyof typeof defaultVisibility];
    }

    // Add reason if field is hidden
    if (!sectionVisibility[field]) {
      reasons[field] = `User has restricted ${field} visibility for this organization`;
    }
  });

  // Name is always visible (required field)
  sectionVisibility.name = true;

  // Create filtered profile based on visibility settings
  const visibleProfile: UserProfile = {
    core: {
      name: profile.core.name, // Always visible
      photoUrl: sectionVisibility.photo ? profile.core.photoUrl : undefined,
      mainTitle: sectionVisibility.title ? profile.core.mainTitle : undefined,
      teamIds: sectionVisibility.experience ? profile.core.teamIds : [],
      mainSkills: sectionVisibility.skills ? profile.core.mainSkills : []
    },
    personal: (sectionVisibility.personal || sectionVisibility.interests) ? {
      ...profile.personal,
      hobbies: sectionVisibility.interests ? profile.personal?.hobbies : undefined,
      favorites: sectionVisibility.interests ? profile.personal?.favorites : undefined,
      learning: sectionVisibility.interests ? profile.personal?.learning : undefined,
      motto: sectionVisibility.personal ? profile.personal?.motto : undefined,
      activities: sectionVisibility.personal ? profile.personal?.activities : undefined,
      customFields: sectionVisibility.personal ? profile.personal?.customFields : undefined
    } : undefined,
    profiles: sectionVisibility.projects ? profile.profiles : {} // Organization-specific profiles
  };

  return {
    visibleProfile,
    sectionVisibility,
    reasons
  };
};

/**
 * Get user's visibility setting for a specific section
 * @param userSettings - User's custom visibility settings
 * @param section - Section name
 * @param organizationId - Current organization ID
 * @param defaultValue - Default visibility value
 */
const getUserVisibilitySetting = (
  userSettings: { [key: string]: any },
  section: string,
  organizationId?: string,
  defaultValue: boolean = true
): boolean => {
  const sectionSettings = userSettings[section];
  
  if (!sectionSettings) {
    return defaultValue;
  }

  // If it's a boolean, use that value
  if (typeof sectionSettings === 'boolean') {
    return sectionSettings;
  }

  // If it's an object with organization-specific settings
  if (typeof sectionSettings === 'object') {
    // First check organization-specific setting
    if (organizationId && sectionSettings[organizationId] !== undefined) {
      return sectionSettings[organizationId];
    }
    
    // Then check 'all' setting (public visibility)
    if (sectionSettings.all !== undefined) {
      return sectionSettings.all;
    }
    
    // Default to false if no specific setting found
    return false;
  }

  return defaultValue;
};

/**
 * Check if user has permission to view specific content
 * @param profile - User profile
 * @param context - Visibility context
 * @param section - Section to check
 */
export const canViewSection = (
  profile: UserProfile,
  context: VisibilityContext,
  section: string
): boolean => {
  const { sectionVisibility } = applyVisibilityRules(profile, context);
  return sectionVisibility[section] !== false;
};

/**
 * Get visibility summary for a profile
 * @param profile - User profile
 * @param context - Visibility context
 */
export const getVisibilitySummary = (
  profile: UserProfile,
  context: VisibilityContext
): {
  level: 'public' | 'organization' | 'private';
  visibleSections: string[];
  hiddenSections: string[];
  totalSections: number;
} => {
  const { sectionVisibility } = applyVisibilityRules(profile, context);
  
  const visibleSections = Object.entries(sectionVisibility)
    .filter(([_, visible]) => visible)
    .map(([section, _]) => section);
    
  const hiddenSections = Object.entries(sectionVisibility)
    .filter(([_, visible]) => !visible)
    .map(([section, _]) => section);

  const totalSections = Object.keys(sectionVisibility).length;
  const visibilityPercentage = visibleSections.length / totalSections;

  let level: 'public' | 'organization' | 'private';
  if (visibilityPercentage >= 0.8) {
    level = 'public';
  } else if (visibilityPercentage >= 0.4) {
    level = 'organization';
  } else {
    level = 'private';
  }

  return {
    level,
    visibleSections,
    hiddenSections,
    totalSections
  };
};