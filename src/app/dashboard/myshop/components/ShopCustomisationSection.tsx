'use client';

import { useState, useEffect } from 'react';
import { Camera, Palette, Save, Loader2, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { userAPI } from '@/lib/api';

export function ShopCustomisationSection() {
  const { user, refreshUser } = useAuth();
  const [bio, setBio] = useState('');
  const [selectedColors, setSelectedColors] = useState<string[]>(['#e5c158']);
  const accentColor = selectedColors[0] || '#e5c158';
  const secondaryColor = selectedColors[1] || accentColor;
  const tertiaryColor = selectedColors[2] || secondaryColor;

  const toggleColor = (hex: string) => {
    setSelectedColors((prev) => {
      if (prev.includes(hex)) {
        return prev.length > 1 ? prev.filter((c) => c !== hex) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), hex];
      }
      return [...prev, hex];
    });
  };
  const [bannerUrl, setBannerUrl] = useState('');
  const [mobileBannerUrl, setMobileBannerUrl] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarBase64, setAvatarBase64] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const activeSlug =
    (typeof window !== 'undefined' ? localStorage.getItem('active_shop_slug') : null) ||
    user?.username ||
    '';

  useEffect(() => {
    if (!activeSlug) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/creator/shop-customisation?username=${encodeURIComponent(activeSlug)}`);
        const json = await res.json();
        if (!cancelled && json?.success && json.data) {
          setBio(json.data.bio || '');
          const rawColors = (json.data.accent_color || '#e5c158')
            .split(',')
            .map((c: string) => c.trim())
            .filter(Boolean);
          setSelectedColors(rawColors.length > 0 ? rawColors.slice(0, 3) : ['#e5c158']);
          setBannerUrl(json.data.banner_url || '');
          setMobileBannerUrl(json.data.mobile_banner_url || '');
        }
      } catch {
        // Ignore fetch errors on initial load
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeSlug]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      toast.error('Please upload a valid image (PNG, JPG, or WEBP)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Profile picture must be less than 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setAvatarPreview(result);
      setAvatarBase64(result);
    };
    reader.readAsDataURL(file);
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>, target: 'desktop' | 'mobile' = 'desktop') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      toast.error('Please upload a valid banner image (PNG, JPG, or WEBP)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Banner image must be less than 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (target === 'mobile') {
        setMobileBannerUrl(reader.result as string);
      } else {
        setBannerUrl(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !user?.username) return;

    setSaving(true);
    try {
      if (avatarBase64) {
        await userAPI.updateProfile({
          name: user.name || user.username,
          phone: user.phone || '',
          profile_img: avatarBase64,
        });
        await refreshUser();
        setAvatarBase64(null);
      }

      const res = await fetch('/api/creator/shop-customisation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: user.id,
          username: activeSlug || user.username,
          bio: bio.trim(),
          accentColor: selectedColors.join(','),
          bannerUrl,
          mobileBannerUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.message || 'Failed to save shop customisation');
      }

      toast.success('Shop customisation saved!');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save shop customisation');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <section className="mb-12 rounded-2xl border border-white/10 bg-neutral-950/60 p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Shop Customisation</h2>
        <p className="text-sm text-gray-400 mt-1">
          Personalise your public shop with your profile picture, banner, accent color, and bio.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Picture */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden border border-white/20 bg-white/5 flex items-center justify-center flex-shrink-0">
            {avatarPreview || user?.profileImg ? (
              <img
                src={avatarPreview || user?.profileImg || ''}
                alt="Shop Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <Camera className="w-6 h-6 text-gray-400" />
            )}
          </div>
          <div>
            <label className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/20 rounded-lg text-xs sm:text-sm text-white cursor-pointer transition-colors">
              <Camera className="w-4 h-4 text-primary" />
              <span>{avatarPreview || user?.profileImg ? 'Change Profile Picture' : 'Upload Profile Picture'}</span>
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Shop Banners (Desktop & Mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Desktop Banner */}
          <div>
            <label className="block text-sm font-semibold text-white/90 mb-0.5">Desktop Banner Image</label>
            <p className="text-xs text-gray-400 mb-2">Recommended: 1280 × 256 px (5:1 ratio)</p>
            {bannerUrl && (
              <div className="relative w-full h-36 rounded-xl overflow-hidden border border-white/20 mb-3">
                <img src={bannerUrl} alt="Desktop Banner Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setBannerUrl('')}
                  className="absolute top-2 right-2 bg-black/75 text-white text-xs px-2.5 py-1 rounded-md hover:bg-black"
                >
                  Remove
                </button>
              </div>
            )}
            <label className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/20 rounded-lg text-xs sm:text-sm text-white cursor-pointer transition-colors">
              <ImageIcon className="w-4 h-4 text-primary" />
              <span>{bannerUrl ? 'Change Desktop Banner' : 'Upload Desktop Banner'}</span>
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={(e) => handleBannerChange(e, 'desktop')}
                className="hidden"
              />
            </label>
          </div>

          {/* Mobile Banner */}
          <div>
            <label className="block text-sm font-semibold text-white/90 mb-0.5">Mobile Banner Image</label>
            <p className="text-xs text-gray-400 mb-2">Recommended: 800 × 320 px (5:2 ratio)</p>
            {mobileBannerUrl && (
              <div className="relative w-full h-36 rounded-xl overflow-hidden border border-white/20 mb-3">
                <img src={mobileBannerUrl} alt="Mobile Banner Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setMobileBannerUrl('')}
                  className="absolute top-2 right-2 bg-black/75 text-white text-xs px-2.5 py-1 rounded-md hover:bg-black"
                >
                  Remove
                </button>
              </div>
            )}
            <label className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/20 rounded-lg text-xs sm:text-sm text-white cursor-pointer transition-colors">
              <ImageIcon className="w-4 h-4 text-primary" />
              <span>{mobileBannerUrl ? 'Change Mobile Banner' : 'Upload Mobile Banner'}</span>
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={(e) => handleBannerChange(e, 'mobile')}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Accent Color (1-3 Colors) */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-white/90 mb-1">
            <Palette className="w-4 h-4 text-primary" />
            Shop Theme Colors (Select 1–3 colors)
          </label>
          <p className="text-xs text-gray-400 mb-3">
            Your primary color styles ~70% of your shop; extra colors add gradients and accents.
          </p>
          <div className="flex items-center gap-2.5 flex-wrap">
            {[
              '#e5c158',
              '#f97316',
              '#10b981',
              '#8b5cf6',
              '#f43f5e',
              '#3b82f6',
              '#06b6d4',
              '#ec4899',
              '#84cc16',
              '#eab308',
            ].map((preset) => {
              const idx = selectedColors.indexOf(preset);
              const isSelected = idx !== -1;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => toggleColor(preset)}
                  className={`relative w-8 h-8 rounded-full border-2 transition-transform ${
                    isSelected ? 'border-white scale-110 ring-2 ring-white/40' : 'border-white/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: preset }}
                  aria-label={`Select color ${preset}`}
                >
                  {isSelected && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-black text-white text-[9px] font-bold flex items-center justify-center border border-white">
                      {idx + 1}
                    </span>
                  )}
                </button>
              );
            })}
            <input
              type="color"
              value={accentColor}
              onChange={(e) => toggleColor(e.target.value)}
              title="Add custom color"
              className="w-9 h-9 rounded-lg bg-transparent border border-white/20 cursor-pointer"
            />
          </div>
        </div>

        {/* Shop Bio */}
        <div>
          <label htmlFor="creatorShopBio" className="block text-sm font-semibold text-white/90 mb-2">
            Shop Bio
          </label>
          <textarea
            id="creatorShopBio"
            rows={3}
            maxLength={240}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell visitors about your shop, art, or brand..."
            className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-primary"
          />
        </div>

        {/* Live Shop Preview */}
        <div className="rounded-xl border border-white/10 bg-black p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
            Live Shop Preview
          </div>
          <div
            className="rounded-xl overflow-hidden border"
            style={{
              borderColor: `${accentColor}88`,
              background: `linear-gradient(135deg, ${accentColor}22 0%, ${secondaryColor}14 60%, ${tertiaryColor}10 100%)`,
            }}
          >
            {bannerUrl ? (
              <div className="w-full h-24 sm:h-28 overflow-hidden border-b-2" style={{ borderColor: accentColor }}>
                <img src={bannerUrl} alt="Banner Preview" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-full h-20 bg-gradient-to-r from-neutral-900 to-neutral-800 border-b-2" style={{ borderColor: accentColor }} />
            )}
            <div className="p-4 flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-full overflow-hidden border-2 flex-shrink-0 bg-neutral-900 flex items-center justify-center"
                style={{ borderColor: accentColor }}
              >
                {avatarPreview || user?.profileImg ? (
                  <img src={avatarPreview || user?.profileImg || ''} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-5 h-5 text-gray-500" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{user?.name || user?.username}</div>
                <div className="text-xs font-semibold" style={{ color: accentColor }}>
                  @{activeSlug || user?.username}
                </div>
                <p className="text-xs text-gray-400 truncate mt-0.5">
                  {bio.trim() || 'Exclusive drops and curated essentials.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 text-black font-bold text-sm rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
