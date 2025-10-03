'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useOrganization } from '@/contexts/OrganizationContext';
import { Organization } from '@/lib/firebase/organizations';

interface OrganizationSwitcherProps {
  className?: string;
  showActivityIndicators?: boolean;
  isMobile?: boolean;
}

interface OrganizationActivity {
  newMembers?: number;
  unreadNotifications?: number;
  recentActivity?: boolean;
}

export const OrganizationSwitcher: React.FC<OrganizationSwitcherProps> = ({ 
  className = '',
  showActivityIndicators = true,
  isMobile = false 
}) => {
  const router = useRouter();
  const { 
    currentOrganization, 
    organizations, 
    setCurrentOrganization,
    switchingOrganization 
  } = useOrganization();
  
  const [isOpen, setIsOpen] = useState(false);
  const [activityData, setActivityData] = useState<Record<string, OrganizationActivity>>({});
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Load activity data for organizations
  useEffect(() => {
    const loadActivityData = async () => {
      if (!showActivityIndicators || organizations.length === 0) return;

      // TODO: Replace with actual API call to get activity data
      // For now, using mock data
      const mockActivity: Record<string, OrganizationActivity> = {};
      organizations.forEach(org => {
        mockActivity[org.id] = {
          newMembers: Math.random() > 0.7 ? Math.floor(Math.random() * 5) + 1 : 0,
          unreadNotifications: Math.random() > 0.5 ? Math.floor(Math.random() * 10) + 1 : 0,
          recentActivity: Math.random() > 0.6
        };
      });
      setActivityData(mockActivity);
    };

    loadActivityData();
  }, [organizations, showActivityIndicators]);

  const handleOrganizationSwitch = async (org: Organization) => {
    if (org.id === currentOrganization?.id) {
      setIsOpen(false);
      return;
    }

    setCurrentOrganization(org);
    setIsOpen(false);

    // Preserve current view/path when switching
    const currentPath = window.location.pathname;
    const preservedPaths = ['/browse', '/list', '/profiles'];
    
    if (!preservedPaths.some(path => currentPath.startsWith(path))) {
      router.push('/browse');
    }
  };

  const getOrganizationIcon = (type?: string) => {
    switch (type) {
      case 'corporate':
        return '🏢';
      case 'community':
        return '👥';
      case 'project':
        return '🚀';
      case 'startup':
        return '💡';
      default:
        return '🏛️';
    }
  };

  const getTotalNotifications = (orgId: string) => {
    const activity = activityData[orgId];
    if (!activity) return 0;
    return (activity.newMembers || 0) + (activity.unreadNotifications || 0);
  };

  if (!currentOrganization) return null;

  // Mobile view
  if (isMobile) {
    return (
      <div className={`${className}`}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">{getOrganizationIcon(currentOrganization.type)}</span>
            <div className="text-left">
              <div className="font-medium text-gray-900">{currentOrganization.name}</div>
              <div className="text-xs text-gray-500">Tap to switch</div>
            </div>
          </div>
          <svg 
            className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isOpen && (
          <div className="border-t border-gray-200 bg-white">
            {organizations.map(org => {
              const notifications = getTotalNotifications(org.id);
              const isActive = org.id === currentOrganization.id;

              return (
                <button
                  key={org.id}
                  onClick={() => handleOrganizationSwitch(org)}
                  disabled={switchingOrganization}
                  className={`w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors ${
                    isActive ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{getOrganizationIcon(org.type)}</span>
                    <div className="text-left">
                      <div className={`font-medium ${isActive ? 'text-blue-600' : 'text-gray-900'}`}>
                        {org.name}
                      </div>
                      <div className="text-xs text-gray-500">{org.members.length} members</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {notifications > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                        {notifications}
                      </span>
                    )}
                    {isActive && (
                      <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Desktop view
  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={switchingOrganization}
        className={`flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-800 text-sm rounded-full hover:bg-blue-200 transition-all ${
          switchingOrganization ? 'opacity-50 cursor-wait' : ''
        }`}
      >
        {currentOrganization.logo ? (
          <img 
            src={currentOrganization.logo} 
            alt={currentOrganization.name}
            className="w-5 h-5 rounded-full object-cover"
          />
        ) : (
          <span className="text-sm">{getOrganizationIcon(currentOrganization.type)}</span>
        )}
        <span className="font-medium">{currentOrganization.name}</span>
        {organizations.length > 1 && (
          <svg 
            className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
        {organizations.length > 1 && organizations.some(org => getTotalNotifications(org.id) > 0) && (
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && organizations.length > 1 && (
        <div className="absolute left-0 mt-2 w-80 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 z-50 overflow-hidden">
          <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Your Organizations
            </p>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {organizations.map((org) => {
              const notifications = getTotalNotifications(org.id);
              const activity = activityData[org.id];
              const isActive = org.id === currentOrganization.id;

              return (
                <button
                  key={org.id}
                  onClick={() => handleOrganizationSwitch(org)}
                  disabled={switchingOrganization}
                  className={`w-full px-4 py-3 hover:bg-gray-50 transition-colors flex items-start gap-3 ${
                    isActive ? 'bg-blue-50' : ''
                  } ${switchingOrganization ? 'opacity-50 cursor-wait' : ''}`}
                >
                  {/* Organization Icon/Logo */}
                  <div className="flex-shrink-0 mt-0.5">
                    {org.logo ? (
                      <img 
                        src={org.logo} 
                        alt={org.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-lg">{getOrganizationIcon(org.type)}</span>
                      </div>
                    )}
                  </div>

                  {/* Organization Info */}
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <h3 className={`font-medium ${isActive ? 'text-blue-600' : 'text-gray-900'}`}>
                        {org.name}
                      </h3>
                      {activity?.recentActivity && (
                        <span className="w-2 h-2 bg-green-500 rounded-full" title="Recent activity"></span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {org.members.length} members
                      {org.type && ` • ${org.type.charAt(0).toUpperCase() + org.type.slice(1)}`}
                    </p>
                    
                    {/* Activity Indicators */}
                    {showActivityIndicators && (activity?.newMembers || activity?.unreadNotifications) && (
                      <div className="flex items-center gap-3 mt-1">
                        {activity.newMembers > 0 && (
                          <span className="text-xs text-green-600 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                            </svg>
                            {activity.newMembers} new
                          </span>
                        )}
                        {activity.unreadNotifications > 0 && (
                          <span className="text-xs text-blue-600 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                            </svg>
                            {activity.unreadNotifications}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Active Indicator */}
                  {isActive && (
                    <div className="flex-shrink-0 mt-1">
                      <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-gray-200 px-4 py-3 bg-gray-50">
            <button
              onClick={() => {
                setIsOpen(false);
                router.push('/organizations/create');
              }}
              className="w-full text-left text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create New Organization
            </button>
          </div>
        </div>
      )}
    </div>
  );
};