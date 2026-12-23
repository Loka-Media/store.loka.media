'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { userAPI } from '@/lib/api';
import { ArrowLeft, Save, User, Phone, Mail, AtSign, AlertCircle, Instagram } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import CreativeLoader from '@/components/CreativeLoader';
import GradientTitle from '@/components/ui/GradientTitle';

export default function EditProfilePage() {
  const { user, isAuthenticated, refreshUser } = useAuth();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    creatorUrl: '',
  });
  const [loading, setLoading] = useState(false);

  const [tempAvatarUrl, setTempAvatarUrl] = useState<string | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [shopBio, setShopBio] = useState('');
  const [shopColor, setShopColor] = useState('#e5c158');
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a valid banner image (PNG, JPG, or WEBP)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Banner image size should be less than 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setBannerUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const validTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a valid image file (PNG, JPG, or WEBP)');
      return;
    }

    // Validate size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      setTempAvatarUrl(resultStr);
      setBase64Image(resultStr);
    };
    reader.onerror = () => {
      toast.error('Failed to read image file');
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (user) {
      const storedUrl =
        user.creatorUrl ||
        user.creator_url ||
        (typeof window !== 'undefined'
          ? localStorage.getItem(`creatorUrl_${user.username}`) ||
            localStorage.getItem(`creatorUrl_${user.email}`) ||
            localStorage.getItem('creatorUrl')
          : '') ||
        '';

      setFormData(prev => ({
        name: user.name || '',
        phone: user.phone || '',
        creatorUrl: prev.creatorUrl || storedUrl,
      }));

      // If storedUrl is still empty, fetch fresh profile from DB API
      if (!storedUrl) {
        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
        if (token) {
          fetch('/api/user/profile', {
            headers: { Authorization: `Bearer ${token}` }
          })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
              if (data?.user) {
                const url = data.user.creator_url || data.user.creatorUrl || '';
                if (url) {
                  setFormData(prev => ({ ...prev, creatorUrl: url }));
                  if (typeof window !== 'undefined') {
                    if (user.username) localStorage.setItem(`creatorUrl_${user.username}`, url);
                    if (user.email) localStorage.setItem(`creatorUrl_${user.email}`, url);
                    localStorage.setItem('creatorUrl', url);
                  }
                }
              }
            })
            .catch(() => {});
        }
      }
    }
  }, [isAuthenticated, user, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }

    if (!formData.phone.trim()) {
      toast.error('Phone number is required');
      return;
    }

    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      toast.error('Phone number must have at least 7 digits');
      return;
    }
    if (phoneDigits.length > 14) {
      toast.error('Phone number cannot exceed 14 digits (combining area code and local number)');
      return;
    }

    try {
      setLoading(true);
      
      const cleanCreatorUrl = formData.creatorUrl ? formData.creatorUrl.trim() : '';

      await userAPI.updateProfile({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        profile_img: base64Image || undefined,
        creatorUrl: cleanCreatorUrl,
        creator_url: cleanCreatorUrl,
      });

      if (user) {
        if (cleanCreatorUrl) {
          localStorage.setItem(`creatorUrl_${user.username}`, cleanCreatorUrl);
          localStorage.setItem(`creatorUrl_${user.email}`, cleanCreatorUrl);
          localStorage.setItem('creatorUrl', cleanCreatorUrl);
        } else {
          localStorage.removeItem(`creatorUrl_${user.username}`);
          localStorage.removeItem(`creatorUrl_${user.email}`);
          localStorage.removeItem('creatorUrl');
        }
        try {
          localStorage.setItem(
            `shop_customisation_${user.username}`,
            JSON.stringify({
              bio: shopBio.trim(),
              color: shopColor,
              bannerUrl: bannerUrl || '',
            })
          );
        } catch {
          // Ignore storage quota errors
        }
      }

      toast.success('Profile updated successfully!');
      
      // Refresh user data in context
      await refreshUser();
      
      // Redirect back to profile
      router.push('/profile');
    } catch (error: unknown) {
      console.error('Update profile error:', error);
      const message = (error as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to update profile';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-black">
        <CreativeLoader variant="default" message="Loading profile editor..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="border-b border-white/10 bg-gradient-to-b from-white/5 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pb-6 sm:pb-8 pt-6 sm:pt-8">
            <GradientTitle text="Edit Profile" size="lg" />
            <p className="mt-2 text-xs sm:text-sm text-gray-400 font-medium">
              Update your personal information
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Current User Info Card */}
        <div className="gradient-border-white-top p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-start gap-6 sm:gap-8">
            {/* Avatar & Username/Email */}
            <div className="flex items-center gap-6">
              {/* Avatar with upload overlay */}
              <div className="flex-shrink-0 relative group">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 border-white/20 bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center relative">
                  {tempAvatarUrl || user?.profileImg ? (
                    <img
                      src={tempAvatarUrl || user?.profileImg || undefined}
                      alt={user?.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                  )}
                </div>
                <label className="absolute -bottom-2 -right-2 bg-orange-500 hover:bg-orange-600 text-white p-1.5 rounded-full cursor-pointer transition-colors shadow-lg border border-black flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                  </svg>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              </div>
              {/* Name & Username */}
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">{user?.name}</h2>
                <p className="text-xs sm:text-sm text-orange-400 font-medium mt-1">@{user?.username}</p>
              </div>
            </div>

            {/* Email & Warning */}
            <div className="flex-1">
              <div className="flex items-center bg-white/5 border border-white/20 rounded-lg px-4 py-2 mb-3">
                <Mail className="w-4 h-4 mr-2 text-white/70" />
                <span className="text-white/80 text-xs sm:text-sm font-medium">{user?.email}</span>
              </div>
              <div className="flex items-start gap-2 bg-orange-500/10 border border-orange-500/50 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-orange-400 font-medium">Email and username cannot be changed. Contact support if you need assistance.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="gradient-border-white-top p-6 sm:p-8 mb-8">
          <div className="space-y-6">
            {/* Shop Customisation: Banner, Accent Color & Bio */}
            <div className="pt-4 border-t border-white/10 space-y-5">
              <h3 className="text-base font-bold text-white">Shop Customisation</h3>

              {/* Store Banner */}
              <div>
                <label className="block text-sm font-semibold text-white/90 mb-2">
                  Shop Banner Image
                </label>
                {bannerUrl && (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden border border-white/20 mb-3">
                    <img src={bannerUrl} alt="Shop Banner Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setBannerUrl(null)}
                      className="absolute top-2 right-2 bg-black/75 text-white text-xs px-2.5 py-1 rounded-md hover:bg-black"
                    >
                      Remove
                    </button>
                  </div>
                )}
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/20 rounded-lg text-xs sm:text-sm text-white cursor-pointer transition-colors">
                  <span>{bannerUrl ? 'Change Banner' : 'Upload Banner'}</span>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleBannerChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Accent Color */}
              <div>
                <label className="block text-sm font-semibold text-white/90 mb-2">
                  Shop Accent Color
                </label>
                <div className="flex items-center gap-3 flex-wrap">
                  {['#e5c158', '#f97316', '#10b981', '#8b5cf6', '#f43f5e', '#3b82f6'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setShopColor(preset)}
                      className={`w-8 h-8 rounded-full border-2 transition-transform ${
                        shopColor === preset ? 'border-white scale-110' : 'border-white/20'
                      }`}
                      style={{ backgroundColor: preset }}
                      aria-label={`Select color ${preset}`}
                    />
                  ))}
                  <input
                    type="color"
                    value={shopColor}
                    onChange={(e) => setShopColor(e.target.value)}
                    className="w-9 h-9 rounded-lg bg-transparent border border-white/20 cursor-pointer"
                  />
                </div>
              </div>

              {/* Shop Bio */}
              <div>
                <label htmlFor="shopBio" className="block text-sm font-semibold text-white/90 mb-2">
                  Shop Bio
                </label>
                <textarea
                  id="shopBio"
                  rows={3}
                  maxLength={240}
                  value={shopBio}
                  onChange={(e) => setShopBio(e.target.value)}
                  placeholder="Tell visitors about your shop, art, or brand..."
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-orange-400"
                />
              </div>
            </div>

            {/* Username Field */}
            <div>
              <label htmlFor="username" className="flex items-center text-base font-bold text-white mb-3">
                <AtSign className="w-4 h-4 mr-2 text-white/70" />
                Username
              </label>
              <input
                type="text"
                id="username"
                value={user?.username}
                disabled
                className="w-full px-4 py-2.5 sm:py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-white/40 transition-all text-sm sm:text-base cursor-not-allowed opacity-60"
                placeholder="Username"
              />
            </div>

            {/* Name Field */}
            <div>
              <label htmlFor="name" className="flex items-center text-base font-bold text-white mb-3">
                <User className="w-4 h-4 mr-2 text-white/70" />
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2.5 sm:py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-white/40 transition-all text-sm sm:text-base"
                placeholder="Enter your full name"
              />
            </div>

            {/* Phone Field */}
            <div>
              <label htmlFor="phone" className="flex items-center text-base font-bold text-white mb-3">
                <Phone className="w-4 h-4 mr-2 text-white/70" />
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2.5 sm:py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-white/40 transition-all text-sm sm:text-base"
                placeholder="Enter your phone number"
              />
              {formData.phone && formData.phone.replace(/\D/g, '').length > 14 && (
                <p className="text-xs text-red-400 mt-1">❌ Phone number cannot exceed 14 digits</p>
              )}
            </div>

            {/* Instagram Profile URL */}
            <div>
              <label htmlFor="creatorUrl" className="flex items-center text-base font-bold text-white mb-3">
                <Instagram className="w-4 h-4 mr-2 text-pink-500" />
                Instagram Profile URL
              </label>
              <input
                type="text"
                id="creatorUrl"
                name="creatorUrl"
                value={formData.creatorUrl}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 sm:py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-all text-sm sm:text-base"
                placeholder="https://instagram.com/yourhandle"
              />
              <p className="text-xs text-gray-400 mt-2">
                Your live Instagram follower count will be displayed next to your creator profile and cards.
              </p>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-white/10">
              <Link
                href="/profile"
                className="px-6 sm:px-8 py-2.5 sm:py-3 text-white/70 hover:text-white border border-white/20 rounded-lg font-bold hover:bg-white/5 transition-all text-xs sm:text-sm"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-6 sm:px-8 py-2.5 sm:py-3 bg-primary hover:bg-primary-hover text-black font-bold rounded-lg hover:shadow-lg transition-all text-xs sm:text-sm gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{loading ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Account Settings */}
        <div className="gradient-border-white-top p-6 sm:p-8">
          <h3 className="text-xl sm:text-2xl font-bold text-white mb-6">Account Settings</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Account Type Card */}
            <div className="gradient-border-white-top p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base sm:text-lg font-bold text-white">Account Type</p>
                  <p className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                    {user?.creatorStatus === 'pending'
                      ? 'Creator application under review'
                      : 'Your Current Account Role'}
                  </p>
                </div>
                {(() => {
                  if (user?.role === 'admin') {
                    return (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border bg-purple-500/20 text-purple-400 border-purple-500/50">
                        Admin
                      </span>
                    );
                  }
                  if (user?.role === 'creator' || user?.creatorStatus === 'approved') {
                    return (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border bg-orange-500/20 text-orange-400 border-orange-500/50">
                        Creator
                      </span>
                    );
                  }
                  if (user?.creatorStatus === 'pending') {
                    return (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-yellow-500/20 text-yellow-300 border-yellow-500/50">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse flex-shrink-0" />
                        Waiting for Approval
                      </span>
                    );
                  }
                  return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border bg-blue-500/20 text-blue-400 border-blue-500/50">
                      User
                    </span>
                  );
                })()}
              </div>
            </div>

            {/* Email Verification Card */}
            <div className="gradient-border-white-top p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base sm:text-lg font-bold text-white">Email Certification</p>
                  <p className="text-xs sm:text-sm text-gray-400 font-medium mt-1">Your Email Verification Status</p>
                </div>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                  user.isVerified
                    ? 'bg-green-500/20 text-green-400 border-green-500/50'
                    : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
                }`}>
                  {user.isVerified ? '✓ Verified' : '⏳ Pending'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}