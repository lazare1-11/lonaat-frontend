"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/authService';
import { User, Mail, Globe, MapPin, Calendar, Edit2, Save, X, Crown } from 'lucide-react';

// Real user profile type from backend
interface UserProfileType {
  id: string;
  email: string;
  name: string;
  role: string;
  plan: string;
  avatar?: string;
  bio?: string;
  website?: string;
  country?: string;
  joinedAt?: string;
  createdAt?: string;
  stats?: {
    totalProducts: number;
    totalNetworks: number;
    totalEarnings: number;
  };
}

export default function UserProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    website: '',
    country: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    console.log('📊 USER PROFILE - Loading real user data from /auth/me');
    setLoading(true);
    setError(null);
    
    try {
      // Use real API call to /auth/me
      const response = await authService.me();
      const userData = response.data;
      
      console.log('✅ USER PROFILE - Real user data loaded:', userData);
      
      // Map backend response to profile format
      const profileData: UserProfileType = {
        id: userData.id,
        email: userData.email,
        name: userData.name || 'User',
        role: userData.role || 'user',
        plan: userData.plan || 'free',
        avatar: userData.avatar,
        bio: userData.bio,
        website: userData.website,
        country: userData.country,
        joinedAt: userData.createdAt || new Date().toISOString(),
        createdAt: userData.createdAt,
        // Mock stats for now - will be replaced in STEP 2
        stats: {
          totalProducts: 128,
          totalNetworks: 7,
          totalEarnings: 66345.60,
        },
      };
      
      setProfile(profileData);
      setFormData({
        name: profileData.name,
        bio: profileData.bio || '',
        website: profileData.website || '',
        country: profileData.country || '',
      });
    } catch (err) {
      console.error('❌ USER PROFILE - Failed to load user data:', err);
      setError('Failed to load profile data');
      
      // Fallback to user from AuthContext if available
      if (user) {
        const fallbackProfile: UserProfileType = {
          id: user.id?.toString() || '',
          email: user.email,
          name: user.name || 'User',
          role: user.role || 'user',
          plan: user.plan || 'free',
          joinedAt: new Date().toISOString(),
          stats: {
            totalProducts: 0,
            totalNetworks: 0,
            totalEarnings: 0,
          },
        };
        setProfile(fallbackProfile);
        setFormData({
          name: fallbackProfile.name,
          bio: '',
          website: '',
          country: '',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    if (profile) {
      setFormData({
        name: profile.name,
        bio: profile.bio || '',
        website: profile.website || '',
        country: profile.country || '',
      });
    }
  };

  const handleSave = async () => {
    // In real app, this would call API to update profile
    console.log('Saving profile:', formData);
    
    if (profile) {
      setProfile({
        ...profile,
        ...formData,
      });
    }
    
    setEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-20 w-20 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <div className="text-center py-8">
          <User className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-2">Failed to load profile</p>
          {error && (
            <p className="text-sm text-red-500 dark:text-red-400 mb-4">{error}</p>
          )}
          <button
            onClick={loadProfile}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
      {/* Header with gradient */}
      <div className="h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
      
      <div className="px-6 pb-6">
        {/* Avatar and basic info */}
        <div className="flex items-start justify-between -mt-16 mb-6">
          <div className="flex items-end gap-4">
            <div className="w-32 h-32 bg-white dark:bg-gray-800 rounded-full border-4 border-white dark:border-gray-800 flex items-center justify-center shadow-lg">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} className="w-full h-full rounded-full object-cover" onError={(e) => { e.currentTarget.src = "/images/default.svg"; }} />
              ) : (
                <User className="w-16 h-16 text-gray-400" />
              )}
            </div>
            <div className="mb-2">
              {editing ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="text-2xl font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 rounded px-3 py-1 border-2 border-blue-500"
                />
              ) : (
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  {profile.name}
                  {profile.role === 'admin' && (
                    <span className="flex items-center" title="Admin">
                      <Crown className="w-5 h-5 text-yellow-500" />
                    </span>
                  )}
                </h2>
              )}
              <p className="text-gray-500 dark:text-gray-400 capitalize">{profile.plan} Plan</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            {editing ? (
              <>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={handleEdit}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Profile details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
              <Mail className="w-5 h-5 text-gray-400" />
              <span>{profile.email}</span>
            </div>
            
            {editing ? (
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  placeholder="Website URL"
                  className="flex-1 bg-gray-100 dark:bg-gray-700 rounded px-3 py-1 text-gray-700 dark:text-gray-300"
                />
              </div>
            ) : profile.website ? (
              <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                <Globe className="w-5 h-5 text-gray-400" />
                <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  {profile.website}
                </a>
              </div>
            ) : null}
            
            {editing ? (
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  placeholder="Country"
                  className="flex-1 bg-gray-100 dark:bg-gray-700 rounded px-3 py-1 text-gray-700 dark:text-gray-300"
                />
              </div>
            ) : profile.country ? (
              <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                <MapPin className="w-5 h-5 text-gray-400" />
                <span>{profile.country}</span>
              </div>
            ) : null}
            
            <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span>Joined {new Date(profile.joinedAt || profile.createdAt || new Date()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
            </div>
          </div>

          <div>
            {editing ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Tell us about yourself..."
                  className="w-full bg-gray-100 dark:bg-gray-700 rounded px-3 py-2 text-gray-700 dark:text-gray-300"
                />
              </div>
            ) : profile.bio ? (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">Bio</h3>
                <p className="text-gray-700 dark:text-gray-300">{profile.bio}</p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Stats */}
        {profile.stats && (
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{profile.stats.totalProducts}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Products</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{profile.stats.totalNetworks}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Networks</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                ${profile.stats.totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Total Earnings</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
