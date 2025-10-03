'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useOrganization } from '@/contexts/OrganizationContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Header } from '@/components/layout/Header';
import { getUserProfile, updateUserProfile } from '@/lib/firebase/profiles';
import { Organization } from '@/lib/firebase/organizations';

interface FieldVisibilitySettings {
  [orgId: string]: {
    [fieldKey: string]: boolean;
  };
}

interface VisibilityTemplate {
  id: string;
  name: string;
  description: string;
  settings: { [fieldKey: string]: boolean };
  isCustom?: boolean;
}

const PROFILE_FIELDS = [
  { key: 'name', label: 'Name', description: 'Your full name', category: 'core', required: true },
  { key: 'photo', label: 'Profile Photo', description: 'Your profile picture', category: 'core' },
  { key: 'title', label: 'Job Title', description: 'Your current role', category: 'core' },
  { key: 'skills', label: 'Skills', description: 'Technical and professional skills', category: 'professional' },
  { key: 'experience', label: 'Experience', description: 'Work history and teams', category: 'professional' },
  { key: 'projects', label: 'Projects', description: 'Projects you have worked on', category: 'professional' },
  { key: 'interests', label: 'Interests', description: 'Hobbies and interests', category: 'personal' },
  { key: 'contact', label: 'Contact Info', description: 'Email, phone, social media', category: 'contact' },
  { key: 'personal', label: 'Personal Details', description: 'Location, languages, etc.', category: 'personal' },
];

const PREDEFINED_TEMPLATES: VisibilityTemplate[] = [
  {
    id: 'corporate',
    name: 'Corporate',
    description: 'Professional fields only',
    settings: {
      name: true, photo: true, title: true, skills: true,
      experience: true, projects: true, interests: false,
      contact: false, personal: false
    }
  },
  {
    id: 'community',
    name: 'Community',
    description: 'Balance of professional and personal',
    settings: {
      name: true, photo: true, title: true, skills: true,
      experience: true, projects: true, interests: true,
      contact: false, personal: true
    }
  },
  {
    id: 'project',
    name: 'Project Team',
    description: 'Focus on skills and experience',
    settings: {
      name: true, photo: true, title: true, skills: true,
      experience: true, projects: true, interests: false,
      contact: true, personal: false
    }
  },
  {
    id: 'full',
    name: 'Full Profile',
    description: 'Everything visible',
    settings: {
      name: true, photo: true, title: true, skills: true,
      experience: true, projects: true, interests: true,
      contact: true, personal: true
    }
  }
];

export default function VisibilitySettingsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { organizations, currentOrganization } = useOrganization();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [visibilitySettings, setVisibilitySettings] = useState<FieldVisibilitySettings>({});
  const [selectedOrgs, setSelectedOrgs] = useState<string[]>([]);
  const [previewMode, setPreviewMode] = useState(false);
  const [previewOrgId, setPreviewOrgId] = useState<string>('');
  const [templates, setTemplates] = useState<VisibilityTemplate[]>(PREDEFINED_TEMPLATES);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [customTemplateName, setCustomTemplateName] = useState('');

  useEffect(() => {
    loadVisibilitySettings();
  }, [user]);

  const loadVisibilitySettings = async () => {
    if (!user) return;

    try {
      const profile = await getUserProfile(user.uid);
      if (profile?.personal?.visibility) {
        setVisibilitySettings(profile.personal.visibility);
      } else {
        // Initialize with default settings for each org
        const defaultSettings: FieldVisibilitySettings = {};
        organizations.forEach(org => {
          defaultSettings[org.id] = {};
          PROFILE_FIELDS.forEach(field => {
            defaultSettings[org.id][field.key] = field.key === 'name' || true;
          });
        });
        setVisibilitySettings(defaultSettings);
      }
    } catch (error) {
      console.error('Error loading visibility settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldToggle = (orgId: string, fieldKey: string) => {
    const field = PROFILE_FIELDS.find(f => f.key === fieldKey);
    if (field?.required) return;

    setVisibilitySettings(prev => ({
      ...prev,
      [orgId]: {
        ...prev[orgId],
        [fieldKey]: !prev[orgId]?.[fieldKey]
      }
    }));
  };

  const handleBulkUpdate = (visible: boolean) => {
    if (selectedOrgs.length === 0 || selectedFields.length === 0) return;

    const newSettings = { ...visibilitySettings };
    selectedOrgs.forEach(orgId => {
      selectedFields.forEach(fieldKey => {
        const field = PROFILE_FIELDS.find(f => f.key === fieldKey);
        if (!field?.required) {
          if (!newSettings[orgId]) newSettings[orgId] = {};
          newSettings[orgId][fieldKey] = visible;
        }
      });
    });

    setVisibilitySettings(newSettings);
    setSelectedOrgs([]);
    setSelectedFields([]);
    setBulkMode(false);
  };

  const applyTemplate = (template: VisibilityTemplate, orgIds?: string[]) => {
    const targetOrgs = orgIds || organizations.map(org => org.id);
    const newSettings = { ...visibilitySettings };

    targetOrgs.forEach(orgId => {
      newSettings[orgId] = { ...template.settings };
    });

    setVisibilitySettings(newSettings);
  };

  const createCustomTemplate = () => {
    if (!customTemplateName || !currentOrganization) return;

    const newTemplate: VisibilityTemplate = {
      id: `custom-${Date.now()}`,
      name: customTemplateName,
      description: 'Custom template',
      settings: visibilitySettings[currentOrganization.id] || {},
      isCustom: true
    };

    setTemplates([...templates, newTemplate]);
    setCustomTemplateName('');
    setShowTemplateModal(false);
  };

  const copyVisibilityFrom = (sourceOrgId: string, targetOrgIds: string[]) => {
    const sourceSettings = visibilitySettings[sourceOrgId];
    if (!sourceSettings) return;

    const newSettings = { ...visibilitySettings };
    targetOrgIds.forEach(orgId => {
      newSettings[orgId] = { ...sourceSettings };
    });

    setVisibilitySettings(newSettings);
  };

  const saveSettings = async () => {
    if (!user) return;

    setSaving(true);
    try {
      await updateUserProfile(user.uid, {
        personal: {
          visibility: visibilitySettings
        }
      });
    } catch (error) {
      console.error('Error saving visibility settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const getVisibilityStats = (orgId: string) => {
    const settings = visibilitySettings[orgId] || {};
    const visibleCount = Object.values(settings).filter(Boolean).length;
    const totalCount = PROFILE_FIELDS.length;
    const percentage = (visibleCount / totalCount) * 100;

    return { visibleCount, totalCount, percentage };
  };

  const getFieldsByCategory = (category: string) => {
    return PROFILE_FIELDS.filter(field => field.category === category);
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <Header />

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {/* Page Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Profile Visibility Settings</h1>
              <p className="mt-2 text-gray-600">
                Control what profile information is visible to each organization
              </p>
            </div>

            {/* Action Bar */}
            <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex gap-3">
                  <button
                    onClick={() => setPreviewMode(!previewMode)}
                    className={`px-4 py-2 rounded-lg font-medium ${
                      previewMode
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {previewMode ? 'Exit Preview' : 'Preview Mode'}
                  </button>

                  <button
                    onClick={() => setBulkMode(!bulkMode)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
                  >
                    {bulkMode ? 'Cancel Bulk Edit' : 'Bulk Edit'}
                  </button>

                  <button
                    onClick={() => setShowTemplateModal(true)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
                  >
                    Templates
                  </button>
                </div>

                <button
                  onClick={saveSettings}
                  disabled={saving}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

              {/* Bulk Mode Controls */}
              {bulkMode && (
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Organizations
                      </label>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {organizations.map(org => (
                          <label key={org.id} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={selectedOrgs.includes(org.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedOrgs([...selectedOrgs, org.id]);
                                } else {
                                  setSelectedOrgs(selectedOrgs.filter(id => id !== org.id));
                                }
                              }}
                              className="mr-2"
                            />
                            <span className="text-sm">{org.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Fields
                      </label>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {PROFILE_FIELDS.filter(f => !f.required).map(field => (
                          <label key={field.key} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={selectedFields.includes(field.key)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedFields([...selectedFields, field.key]);
                                } else {
                                  setSelectedFields(selectedFields.filter(k => k !== field.key));
                                }
                              }}
                              className="mr-2"
                            />
                            <span className="text-sm">{field.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col justify-end gap-2">
                      <button
                        onClick={() => handleBulkUpdate(true)}
                        disabled={selectedOrgs.length === 0 || selectedFields.length === 0}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                      >
                        Make Visible
                      </button>
                      <button
                        onClick={() => handleBulkUpdate(false)}
                        disabled={selectedOrgs.length === 0 || selectedFields.length === 0}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                      >
                        Make Hidden
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Preview Mode */}
            {previewMode && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Preview Mode</h3>
                <p className="text-sm text-gray-600 mb-3">
                  See how your profile appears to members of each organization
                </p>
                <select
                  value={previewOrgId}
                  onChange={(e) => setPreviewOrgId(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Select organization to preview</option>
                  {organizations.map(org => (
                    <option key={org.id} value={org.id}>{org.name}</option>
                  ))}
                </select>

                {previewOrgId && (
                  <div className="mt-4 p-4 bg-white rounded-lg border">
                    <h4 className="font-medium mb-2">Visible Fields in {organizations.find(o => o.id === previewOrgId)?.name}:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {PROFILE_FIELDS.filter(field =>
                        visibilitySettings[previewOrgId]?.[field.key] !== false
                      ).map(field => (
                        <div key={field.key} className="flex items-center">
                          <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm">{field.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Organization Tabs */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="border-b">
                <nav className="flex space-x-4 px-6 overflow-x-auto">
                  {organizations.map(org => {
                    const stats = getVisibilityStats(org.id);
                    return (
                      <button
                        key={org.id}
                        onClick={() => setPreviewOrgId(org.id)}
                        className={`py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap ${
                          previewOrgId === org.id
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        <span>{org.name}</span>
                        <span className="ml-2 text-xs text-gray-400">
                          ({stats.visibleCount}/{stats.totalCount})
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Field Settings by Category */}
              {organizations.map(org => (
                <div
                  key={org.id}
                  className={`p-6 ${previewOrgId !== org.id && previewOrgId !== '' ? 'hidden' : ''}`}
                >
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold">{org.name}</h3>
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => applyTemplate(PREDEFINED_TEMPLATES[3], [org.id])}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          Show All
                        </button>
                        <button
                          onClick={() => applyTemplate(PREDEFINED_TEMPLATES[0], [org.id])}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          Professional Only
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${getVisibilityStats(org.id).percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Field Categories */}
                  {['core', 'professional', 'personal', 'contact'].map(category => (
                    <div key={category} className="mb-6">
                      <h4 className="font-medium text-gray-700 mb-3 capitalize">{category}</h4>
                      <div className="space-y-3">
                        {getFieldsByCategory(category).map(field => (
                          <div
                            key={field.key}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                          >
                            <div className="flex-1">
                              <div className="flex items-center">
                                <span className="font-medium text-gray-900">{field.label}</span>
                                {field.required && (
                                  <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                    Required
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">{field.description}</p>
                            </div>

                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={visibilitySettings[org.id]?.[field.key] !== false}
                                onChange={() => handleFieldToggle(org.id, field.key)}
                                disabled={field.required}
                                className="sr-only peer"
                              />
                              <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 ${
                                field.required ? 'opacity-50 cursor-not-allowed' : ''
                              }`} />
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Template Modal */}
            {showTemplateModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                  <h2 className="text-2xl font-bold mb-4">Visibility Templates</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {templates.map(template => (
                      <div key={template.id} className="border rounded-lg p-4">
                        <h3 className="font-semibold">{template.name}</h3>
                        <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                        <button
                          onClick={() => {
                            applyTemplate(template);
                            setShowTemplateModal(false);
                          }}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          Apply to All Organizations
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-2">Create Custom Template</h3>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customTemplateName}
                        onChange={(e) => setCustomTemplateName(e.target.value)}
                        placeholder="Template name"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                      />
                      <button
                        onClick={createCustomTemplate}
                        disabled={!customTemplateName}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      >
                        Create
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowTemplateModal(false)}
                    className="mt-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}