import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconCamera,
  IconCheck,
  IconKey,
  IconLayoutDashboard,
  IconLogout,
  IconShieldCheck,
  IconTrash,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import api from '../../lib/api';
import PortalModal from './PortalModal';
import {
  clearAuthSession,
  getDashboardPathForRole,
  getShortDisplayName,
  getUserInitials,
  resizeImageToDataUrl,
  updateStoredUser,
  useAuthSession,
} from '../../lib/auth';
import { cn } from '../../lib/utils';

const SIZE_CLASSES = {
  sm: 'w-7 h-7 text-[11px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-11 h-11 text-sm',
  xl: 'w-20 h-20 text-xl',
};

export function UserAvatarBadge({ user, size = 'md', className }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = getUserInitials(user?.name || user?.email);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  useEffect(() => {
    setImgFailed(false);
  }, [user?.profileImage]);

  return (
    <div
      className={cn(
        'relative shrink-0 rounded-full overflow-hidden border border-subtle bg-brand text-on-brand font-mono font-bold flex items-center justify-center shadow-sm select-none',
        sizeClass,
        className
      )}
    >
      {user?.profileImage && !imgFailed ? (
        <img
          src={user.profileImage}
          alt={user?.name ? `${user.name} avatar` : 'User avatar'}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}

const MFA_MODAL_INITIAL = Object.freeze({
  phase: 'idle_disabled', // 'idle_disabled' | 'initializing' | 'awaiting_code' | 'verifying' | 'idle_enabled' | 'disabling'
  secret: '',
  otpauthUrl: '',
  error: '',
  feedback: '',
});

const mfaModalReducer = (state, action) => {
  switch (action.type) {
    case 'SYNC':
      return {
        phase: action.enabled ? 'idle_enabled' : 'idle_disabled',
        secret: '',
        otpauthUrl: '',
        error: '',
        feedback: '',
      };
    case 'START_INIT':
      return { ...state, phase: 'initializing', error: '', feedback: '' };
    case 'INIT_SUCCESS':
      return {
        phase: 'awaiting_code',
        secret: action.secret,
        otpauthUrl: action.otpauthUrl || '',
        error: '',
        feedback: '',
      };
    case 'START_VERIFY':
      return { ...state, phase: 'verifying', error: '' };
    case 'ENABLE_SUCCESS':
      return {
        phase: 'idle_enabled',
        secret: '',
        otpauthUrl: '',
        error: '',
        feedback: 'Two-factor authentication is now enabled.',
      };
    case 'START_DISABLE':
      return { ...state, phase: 'disabling', error: '' };
    case 'DISABLE_SUCCESS':
      return {
        phase: 'idle_disabled',
        secret: '',
        otpauthUrl: '',
        error: '',
        feedback: 'Two-factor authentication disabled.',
      };
    case 'CANCEL_SETUP':
      return { ...MFA_MODAL_INITIAL, phase: 'idle_disabled' };
    case 'FAIL':
      return {
        ...state,
        phase:
          state.phase === 'verifying'
            ? 'awaiting_code'
            : state.phase === 'initializing'
            ? 'idle_disabled'
            : state.phase === 'disabling'
            ? 'idle_enabled'
            : state.phase,
        error: action.error || 'MFA operation failed.',
      };
    default:
      return state;
  }
};

export function AvatarUploadModal({ open, onClose, user }) {
  const fileInputRef = useRef(null);
  const closeTimerRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(user?.profileImage || '');
  const [uploadState, setUploadState] = useState({ status: 'idle', error: '' }); // 'idle' | 'saving' | 'saved'

  useEffect(() => {
    if (open) {
      setPreviewUrl(user?.profileImage || '');
      setUploadState({ status: 'idle', error: '' });
    }
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, [open, user?.profileImage]);

  if (!open) return null;

  const saving = uploadState.status === 'saving';
  const savedOk = uploadState.status === 'saved';
  const error = uploadState.error;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadState({ status: 'idle', error: '' });
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      setPreviewUrl(dataUrl);
    } catch (err) {
      setUploadState({ status: 'idle', error: err.message || 'Unable to process image file.' });
    }
    e.target.value = '';
  };

  const handleSave = async () => {
    if (uploadState.status === 'saving') return;
    setUploadState({ status: 'saving', error: '' });
    try {
      const res = await api.auth.updateProfile({ profileImage: previewUrl });
      if (res && res.success === false) {
        setUploadState({ status: 'idle', error: res.message || 'Failed to update avatar.' });
        return;
      }
      if (res && res.success && res.user) {
        updateStoredUser(res.user);
      } else {
        setUploadState({ status: 'idle', error: 'Unexpected server response updating avatar.' });
        return;
      }
      setUploadState({ status: 'saved', error: '' });
      closeTimerRef.current = setTimeout(() => {
        setUploadState({ status: 'idle', error: '' });
        onClose();
      }, 650);
    } catch {
      setUploadState({ status: 'idle', error: 'Could not save avatar. Please try again.' });
    }
  };

  const handleRemove = async () => {
    if (uploadState.status === 'saving') return;
    setUploadState({ status: 'saving', error: '' });
    try {
      const res = await api.auth.updateProfile({ profileImage: '' });
      if (res && res.success === false) {
        setUploadState({ status: 'idle', error: res.message || 'Failed to remove profile photo.' });
        return;
      }
      if (res && res.success && res.user) {
        updateStoredUser(res.user);
      } else {
        updateStoredUser({ profileImage: '' });
      }
      setPreviewUrl('');
      setUploadState({ status: 'saved', error: '' });
      closeTimerRef.current = setTimeout(() => {
        setUploadState({ status: 'idle', error: '' });
        onClose();
      }, 500);
    } catch {
      setUploadState({ status: 'idle', error: 'Failed to remove profile photo.' });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#171a15]/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Update profile photo"
    >
      <div className="w-full max-w-sm rounded-3xl bg-sidebar border border-subtle p-6 shadow-2xl relative font-sans">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
          aria-label="Close avatar dialog"
        >
          <IconX className="w-4 h-4" />
        </button>

        <h3 className="text-lg font-bold font-display text-ink-primary">Profile Photo</h3>
        <p className="text-xs text-ink-secondary mt-1">
          Upload an image from your device. Appears across navigation and your digital badge.
        </p>

        <div className="my-6 flex flex-col items-center gap-4">
          <div className="relative">
            <UserAvatarBadge user={{ ...user, profileImage: previewUrl }} size="xl" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-brand hover:bg-brand-hover text-on-brand border-2 border-sidebar flex items-center justify-center shadow-md cursor-pointer transition-transform active:scale-95"
              title="Choose photo from device"
            >
              <IconCamera className="w-4 h-4" />
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-semibold text-ink-primary flex items-center gap-2 transition-colors cursor-pointer"
          >
            <IconUpload className="w-3.5 h-3.5 text-brand-deep" />
            <span>Choose Image from Device</span>
          </button>
        </div>

        {error && (
          <div className="mb-3 p-2.5 rounded-xl bg-status-danger/15 border border-status-danger/30 text-xs text-coral-ink">
            {error}
          </div>
        )}

        {savedOk && (
          <div className="mb-3 p-2.5 rounded-xl bg-status-available/15 border border-status-available/30 text-xs text-brand-deep flex items-center gap-1.5">
            <IconCheck className="w-4 h-4" />
            <span>Profile photo updated!</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-subtle/70">
          <button
            type="button"
            disabled={saving || !previewUrl}
            onClick={handleRemove}
            className="px-3 py-2 rounded-xl bg-surface hover:bg-status-danger/15 text-xs font-medium text-ink-secondary hover:text-coral-ink border border-subtle flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <IconTrash className="w-3.5 h-3.5" />
            <span>Remove</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-surface text-xs font-medium text-ink-secondary hover:text-ink-primary border border-subtle cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-xs font-semibold text-on-brand cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Photo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MfaSettingsModal({ open, onClose, user }) {
  const [mfaFsm, dispatch] = React.useReducer(mfaModalReducer, MFA_MODAL_INITIAL);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedSecret, setCopiedSecret] = useState(false);

  useEffect(() => {
    if (open) {
      dispatch({ type: 'SYNC', enabled: Boolean(user?.mfaEnabled) });
      setCode('');
      setPassword('');
      setQrDataUrl('');
      setCopiedSecret(false);
    }
  }, [open, user?.mfaEnabled]);

  useEffect(() => {
    let active = true;
    if (!open || !mfaFsm.otpauthUrl) {
      setQrDataUrl('');
      return undefined;
    }
    import('qrcode')
      .then((QRCode) =>
        QRCode.toDataURL(mfaFsm.otpauthUrl, {
          width: 176,
          margin: 2,
          color: { dark: '#111112', light: '#f4f4ed' },
        })
      )
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [open, mfaFsm.otpauthUrl]);

  const loading = ['initializing', 'verifying', 'disabling'].includes(mfaFsm.phase);
  const showingEnabledView = mfaFsm.phase === 'idle_enabled' || mfaFsm.phase === 'disabling';
  const showingSetupForm = mfaFsm.phase === 'awaiting_code' || mfaFsm.phase === 'verifying';

  const handleCopySecret = async () => {
    if (!mfaFsm.secret || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(mfaFsm.secret);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 1800);
    } catch {}
  };

  const handleStartSetup = async () => {
    dispatch({ type: 'START_INIT' });
    try {
      const res = await api.auth.mfaSetup();
      if (!res || res.success === false || !res.secret) {
        dispatch({ type: 'FAIL', error: res?.message || 'Unable to generate authenticator secret.' });
      } else {
        dispatch({ type: 'INIT_SUCCESS', secret: res.secret, otpauthUrl: res.otpauthUrl });
      }
    } catch {
      dispatch({ type: 'FAIL', error: 'Unable to reach server to initialize MFA setup.' });
    }
  };

  const handleEnableMfa = async (e) => {
    e.preventDefault();
    dispatch({ type: 'START_VERIFY' });
    try {
      const res = await api.auth.mfaVerifySetup(code.trim());
      if (!res || res.success === false) {
        dispatch({ type: 'FAIL', error: res?.message || 'Invalid 6-digit verification code.' });
      } else {
        updateStoredUser(res.user || { mfaEnabled: true });
        dispatch({ type: 'ENABLE_SUCCESS' });
        setCode('');
      }
    } catch {
      dispatch({ type: 'FAIL', error: 'Failed to verify authenticator code.' });
    }
  };

  const handleDisableMfa = async (e) => {
    e.preventDefault();
    dispatch({ type: 'START_DISABLE' });
    try {
      const res = await api.auth.mfaDisable({ code: code.trim(), password });
      if (!res || res.success === false) {
        dispatch({ type: 'FAIL', error: res?.message || 'Could not disable MFA.' });
      } else {
        updateStoredUser(res.user || { mfaEnabled: false });
        dispatch({ type: 'DISABLE_SUCCESS' });
        setCode('');
        setPassword('');
      }
    } catch {
      dispatch({ type: 'FAIL', error: 'Failed to disable two-factor authentication.' });
    }
  };

  return (
    <PortalModal isOpen={open && Boolean(user)} onClose={onClose} maxWidthClass="max-w-md">
      <div className="font-sans">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
          aria-label="Close security modal"
        >
          <IconX className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl bg-brand/15 border border-brand/30 flex items-center justify-center text-brand-deep">
            <IconShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-ink-primary">Two-Factor Authentication</h3>
            <p className="text-xs text-ink-secondary">
              Authenticator code protection for your EventSphere account
            </p>
          </div>
        </div>

        {mfaFsm.error && (
          <div className="mt-3 p-2.5 rounded-lg bg-status-danger/15 border border-status-danger/30 text-coral-ink text-xs">
            {mfaFsm.error}
          </div>
        )}

        {mfaFsm.feedback && (
          <div className="mt-3 p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <IconCheck className="w-4 h-4 shrink-0" />
            <span>{mfaFsm.feedback}</span>
          </div>
        )}

        {showingEnabledView ? (
          <form onSubmit={handleDisableMfa} className="mt-4 space-y-3">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-ink-primary flex items-center justify-between">
              <span className="font-semibold">Authenticator 2FA Active</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold uppercase">
                Protected
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-ink-secondary mb-1">
                6-Digit Authenticator Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-3 py-2 rounded-xl bg-surface border border-subtle text-sm font-mono text-ink-primary"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-ink-secondary mb-1">
                Account Password (optional if 6-digit code matches)
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-surface border border-subtle text-sm text-ink-primary"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-surface text-xs font-medium text-ink-secondary hover:text-ink-primary border border-subtle cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="px-4 py-2 rounded-xl bg-status-danger/20 hover:bg-status-danger/30 text-xs font-semibold text-coral-ink border border-status-danger/30 cursor-pointer disabled:opacity-50"
              >
                {mfaFsm.phase === 'disabling' ? 'Disabling...' : 'Disable MFA'}
              </button>
            </div>
          </form>
        ) : !showingSetupForm ? (
          <div className="mt-4 space-y-4">
            <p className="text-xs text-ink-secondary leading-relaxed">
              Add a 6-digit verification step with Google Authenticator, Authy, or 1Password when signing in.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-surface text-xs font-medium text-ink-secondary hover:text-ink-primary border border-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleStartSetup}
                className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-xs font-semibold text-on-brand cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
              >
                <IconKey className="w-3.5 h-3.5" />
                <span>{mfaFsm.phase === 'initializing' ? 'Generating...' : 'Generate Authenticator Key'}</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleEnableMfa} className="mt-4 space-y-3">
            <div className="p-3.5 rounded-xl bg-surface border border-subtle space-y-3">
              <p className="text-[11px] font-semibold text-ink-secondary">
                1. Scan this QR code in Google Authenticator, Authy, or 1Password:
              </p>

              {qrDataUrl && (
                <div className="flex justify-center">
                  <div className="p-2.5 rounded-2xl bg-[#f4f4ed] border-2 border-brand shadow-md">
                    <img
                      src={qrDataUrl}
                      alt="Two-factor authenticator QR code"
                      className="w-40 h-40 block rounded-lg"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                    Manual Setup Key (Base32)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySecret}
                    className="px-2 py-0.5 rounded-lg bg-app hover:bg-sidebar border border-subtle text-[10px] font-semibold text-brand-deep cursor-pointer inline-flex items-center gap-1"
                  >
                    {copiedSecret && <IconCheck className="w-3 h-3" />}
                    <span>{copiedSecret ? 'Copied' : 'Copy Key'}</span>
                  </button>
                </div>
                <p className="font-mono text-xs font-bold text-ink-primary break-all select-all bg-app px-2.5 py-1.5 rounded-lg border border-subtle/80">
                  {mfaFsm.secret}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-ink-secondary mb-1">
                2. Enter the 6-digit code shown in your app:
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-3 py-2 rounded-xl bg-surface border border-subtle text-sm font-mono text-ink-primary"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => dispatch({ type: 'CANCEL_SETUP' })}
                className="px-3.5 py-2 rounded-xl bg-surface text-xs font-medium text-ink-secondary hover:text-ink-primary border border-subtle cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-xs font-semibold text-on-brand cursor-pointer disabled:opacity-60"
              >
                {mfaFsm.phase === 'verifying' ? 'Verifying...' : 'Verify & Enable 2FA'}
              </button>
            </div>
          </form>
        )}
      </div>
    </PortalModal>
  );
}

export default function UserAvatarMenu() {
  const navigate = useNavigate();
  const { user } = useAuthSession();
  // Mutually exclusive UI overlay FSM: 'none' | 'menu' | 'avatar' | 'mfa'
  const [activeOverlay, setActiveOverlay] = useState('none');
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActiveOverlay((prev) => (prev === 'menu' ? 'none' : prev));
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  if (!user) return null;

  const menuOpen = activeOverlay === 'menu';
  const roleBadgeLabel =
    user.role === 'admin' ? 'Organizer' : user.role === 'exhibitor' ? 'Exhibitor' : 'Attendee';

  return (
    <>
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setActiveOverlay((prev) => (prev === 'menu' ? 'none' : 'menu'))}
          aria-expanded={menuOpen}
          aria-label="Open account menu"
          className="inline-flex items-center gap-2 p-1 pr-2.5 rounded-full bg-surface/95 hover:bg-surface-hover border border-subtle hover:border-brand transition-all shadow-sm cursor-pointer select-none"
        >
          <UserAvatarBadge user={user} size="sm" />
          <span className="hidden md:inline-block max-w-[110px] truncate text-xs font-semibold text-ink-primary font-sans">
            {getShortDisplayName(user.name, 'Account')}
          </span>
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-sidebar border border-subtle shadow-2xl p-2 z-50 backdrop-blur-xl font-sans">
            <div className="flex items-center gap-3 p-2.5 border-b border-subtle/70 mb-1.5">
              <div className="relative shrink-0">
                <UserAvatarBadge user={user} size="lg" />
                <button
                  type="button"
                  onClick={() => setActiveOverlay('avatar')}
                  title="Change profile picture"
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-brand text-on-brand border border-sidebar flex items-center justify-center cursor-pointer"
                >
                  <IconCamera className="w-3 h-3" />
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-ink-primary truncate">{user.name}</p>
                <p className="text-[11px] text-ink-secondary truncate">{user.email}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-brand/15 text-brand-deep border border-brand/30 text-[10px] font-semibold uppercase tracking-wide">
                  {roleBadgeLabel}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveOverlay('none');
                navigate(getDashboardPathForRole(user.role));
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-ink-primary hover:bg-surface transition-colors cursor-pointer text-left"
            >
              <IconLayoutDashboard className="w-4 h-4 text-brand-deep" />
              <span>Open {roleBadgeLabel} Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveOverlay('avatar')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-ink-primary hover:bg-surface transition-colors cursor-pointer text-left"
            >
              <IconCamera className="w-4 h-4 text-bronze-ink" />
              <span>Change Avatar Photo</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveOverlay('mfa')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-ink-primary hover:bg-surface transition-colors cursor-pointer text-left"
            >
              <IconShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>{user.mfaEnabled ? 'MFA Active • Manage 2FA' : 'Two-Factor Auth (2FA)'}</span>
            </button>

            <div className="my-1.5 border-t border-subtle/70" />

            <button
              type="button"
              onClick={async () => {
                setActiveOverlay('none');
                await clearAuthSession();
                navigate('/login');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-coral-ink hover:bg-status-danger/15 transition-colors cursor-pointer text-left"
            >
              <IconLogout className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>

      <AvatarUploadModal
        open={activeOverlay === 'avatar'}
        onClose={() => setActiveOverlay('none')}
        user={user}
      />

      <MfaSettingsModal
        open={activeOverlay === 'mfa'}
        onClose={() => setActiveOverlay('none')}
        user={user}
      />
    </>
  );
}
