import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  IconCheck,
  IconSparkles,
  IconTrash,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import api from '../../lib/api';
import {
  getUserInitials,
  resizeImageToDataUrl,
  updateStoredUser,
} from '../../lib/auth';
import { acquirePageScrollLock, releasePageScrollLock } from '../../lib/smoothScroll';

/**
 * Shown right after creating or first connecting an account via Google/GitHub OAuth
 * so the user can choose to keep their provider profile picture, upload a custom photo,
 * or clear to monogram initials.
 */
export default function OAuthAvatarChoiceModal({
  open,
  provider = 'google',
  user,
  onClose,
}) {
  const [selectedImage, setSelectedImage] = useState(user?.profileImage || '');
  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setSelectedImage(user?.profileImage || '');
      setErrorText('');
    }
  }, [open, user?.profileImage]);

  useEffect(() => {
    if (!open) return;
    acquirePageScrollLock();
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      releasePageScrollLock();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, saving, onClose]);

  if (!open || !user || typeof document === 'undefined') return null;

  const providerLabel = provider === 'github' ? 'GitHub' : 'Google';
  const initials = getUserInitials(user.name || user.email);
  const hasProviderPhoto = Boolean(selectedImage);

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorText('');
    try {
      const cropped = await resizeImageToDataUrl(file, 256);
      setSelectedImage(cropped);
    } catch (err) {
      setErrorText(err?.message || 'Unable to process selected photo.');
    }
  };

  const handleSaveChoice = async (targetImage) => {
    setSaving(true);
    setErrorText('');
    try {
      const res = await api.auth.updateProfile({ profileImage: targetImage });
      if (res?.success && res.user) {
        updateStoredUser(res.user);
      }
      onClose();
    } catch {
      setErrorText('Could not save profile picture. You can change it anytime from the top menu.');
    } finally {
      setSaving(false);
    }
  };

  const handleKeepCurrent = () => {
    if (selectedImage !== (user?.profileImage || '')) {
      handleSaveChoice(selectedImage);
      return;
    }
    onClose();
  };

  return createPortal(
    <div
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="Choose your EventSphere profile picture"
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-[#111112]/80 backdrop-blur-md"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl font-sans text-ink-primary">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Close avatar chooser"
          className="absolute top-5 right-5 text-ink-secondary hover:text-ink-primary cursor-pointer"
        >
          <IconX className="w-5 h-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand/15 border border-brand/35 text-[11px] font-mono font-semibold text-brand-deep mb-3">
          <IconSparkles className="w-3.5 h-3.5" />
          <span>Connected with {providerLabel}</span>
        </div>

        <h2 className="text-xl font-bold font-display text-ink-primary">
          Use your {providerLabel} photo?
        </h2>
        <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">
          Choose whether to keep your {providerLabel} profile picture on your digital badge and
          header, upload a different photo, or use initials.
        </p>

        {/* Live Avatar Preview */}
        <div className="my-6 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-brand/60 bg-brand text-on-brand font-mono font-bold text-2xl flex items-center justify-center shadow-lg">
            {hasProviderPhoto ? (
              <img
                src={selectedImage}
                alt={user.name || 'Profile preview'}
                referrerPolicy="no-referrer"
                onError={() => setSelectedImage('')}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <p className="mt-3 text-sm font-semibold text-ink-primary">{user.name}</p>
          <p className="text-xs font-mono text-ink-muted">{user.email}</p>
        </div>

        {errorText && (
          <div className="mb-4 p-2.5 rounded-xl bg-status-danger/15 border border-status-danger/35 text-coral-ink text-xs">
            {errorText}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleFilePick}
          className="hidden"
        />

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={handleKeepCurrent}
            className="w-full h-11 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
          >
            <IconCheck className="w-4 h-4" />
            <span>
              {saving
                ? 'Saving...'
                : selectedImage !== (user?.profileImage || '')
                ? 'Save Selected Photo'
                : hasProviderPhoto
                ? `Use ${providerLabel} Photo`
                : 'Continue with Initials'}
            </span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-10 rounded-xl bg-app hover:bg-surface border border-subtle hover:border-brand/50 text-ink-primary font-medium text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
          >
            <IconUpload className="w-4 h-4 text-brand-deep" />
            <span>Upload &amp; Change Photo</span>
          </button>

          {hasProviderPhoto && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveChoice('')}
              className="w-full h-9 rounded-xl text-ink-secondary hover:text-coral-ink text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
            >
              <IconTrash className="w-3.5 h-3.5" />
              <span>Use Initials Instead ({initials})</span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
