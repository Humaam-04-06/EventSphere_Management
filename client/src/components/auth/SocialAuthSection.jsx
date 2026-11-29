import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  IconAlertTriangle,
  IconBrandGithub,
  IconBrandGoogle,
  IconBrandOnlyfans,
  IconCheck,
  IconX,
} from '@tabler/icons-react';
import api from '../../lib/api';
import { getDashboardPathForRole, setAuthSession } from '../../lib/auth';
import { useRequestModalMachine } from '../../lib/stateMachines';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { BottomGradient, LabelInputContainer } from './AuthShell';

const OAUTH_PROVIDERS = [
  {
    id: 'google',
    name: 'Google',
    buttonLabel: 'Continue with Google',
    Icon: IconBrandGoogle,
    defaultName: 'Alex Morgan',
    defaultEmail: 'alex.morgan@gmail.com',
    defaultCompany: 'DeepTech Partners',
  },
  {
    id: 'github',
    name: 'GitHub',
    buttonLabel: 'Continue with GitHub',
    Icon: IconBrandGithub,
    defaultName: 'Jordan Rivera',
    defaultEmail: 'dev.jordan@github.users.io',
    defaultCompany: 'Open Robotics Labs',
  },
  {
    id: 'onlyfans',
    name: 'OnlyFans',
    buttonLabel: 'Continue with OnlyFans',
    Icon: IconBrandOnlyfans,
    defaultName: 'Sam Carter',
    defaultEmail: 'creator.sam@onlyfans.social',
    defaultCompany: 'Creator Media Studio',
  },
];

export default function SocialAuthSection({
  role = 'attendee',
  autoDetectRole = false,
  inviteCode = '',
  prefillEmail = '',
  prefillName = '',
  prefillCompany = '',
  prefillAvatar = '',
  disabled = false,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const modal = useRequestModalMachine();
  const [oauthName, setOauthName] = useState('');
  const [oauthEmail, setOauthEmail] = useState('');
  const [oauthCompany, setOauthCompany] = useState('');
  const navTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  const activeProvider = modal.state.target;
  const isModalOpen = modal.state.status !== 'closed' && Boolean(activeProvider);
  const isSubmitting = modal.state.status === 'submitting';
  const isConnected = modal.state.status === 'succeeded';

  const roleLabel =
    role === 'admin' ? 'Organizer' : role.charAt(0).toUpperCase() + role.slice(1);

  const openProviderModal = (provider) => {
    setOauthName(prefillName?.trim() || provider.defaultName);
    setOauthEmail(prefillEmail?.trim() || provider.defaultEmail);
    setOauthCompany(prefillCompany?.trim() || provider.defaultCompany);
    modal.open(provider);
  };

  const handleOAuthSubmit = async (e) => {
    e.preventDefault();
    if (!activeProvider || modal.state.status !== 'editing') return;
    modal.submit();

    try {
      const response = await api.auth.oauthLogin({
        provider: activeProvider.id,
        email: oauthEmail.trim(),
        name: oauthName.trim(),
        company: oauthCompany.trim(),
        role,
        profileImage: prefillAvatar || '',
        ...(role === 'admin' && inviteCode ? { inviteCode } : {}),
      });

      if (!response || response.success === false || !response.user) {
        modal.fail(response?.message || `Unable to sign in with ${activeProvider.name}.`);
        return;
      }

      const signedUser = response.user;
      setAuthSession(signedUser);

      const actualDashboard = getDashboardPathForRole(signedUser.role || role);
      const requestedFrom = location.state?.from;
      const destination =
        requestedFrom && !requestedFrom.startsWith('/dashboard')
          ? requestedFrom
          : actualDashboard;

      modal.succeed();
      navTimerRef.current = setTimeout(() => {
        modal.close();
        navigate(destination, { replace: true });
      }, 650);
    } catch {
      modal.fail('Unable to reach server for social authentication.');
    }
  };

  const providerModal =
    isModalOpen &&
    typeof document !== 'undefined' &&
    createPortal(
      <div
        className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-label={`Continue with ${activeProvider.name}`}
      >
        <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-black border border-neutral-200 dark:border-zinc-800 p-6 sm:p-8 shadow-2xl font-sans">
          <button
            type="button"
            onClick={modal.close}
            className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
            aria-label="Close social sign in dialog"
          >
            <IconX className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 flex items-center justify-center text-neutral-900 dark:text-white shrink-0">
              <activeProvider.Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                {activeProvider.buttonLabel}
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                {autoDetectRole ? (
                  'Signing in with your existing account role'
                ) : (
                  <>
                    Connecting account as <strong className="font-semibold">{roleLabel}</strong>
                  </>
                )}
              </p>
            </div>
          </div>

          {modal.state.error && (
            <div className="mb-4 p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
              <IconAlertTriangle className="w-4 h-4 shrink-0" />
              <span>{modal.state.error}</span>
            </div>
          )}

          {isConnected && (
            <div className="mb-4 p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <IconCheck className="w-4 h-4 shrink-0" />
              <span>Authenticated via {activeProvider.name}! Opening dashboard...</span>
            </div>
          )}

          <form onSubmit={handleOAuthSubmit} className="space-y-4">
            <LabelInputContainer>
              <Label htmlFor="oauth-name">Full Name</Label>
              <Input
                id="oauth-name"
                type="text"
                required
                value={oauthName}
                onChange={(e) => setOauthName(e.target.value)}
              />
            </LabelInputContainer>

            <LabelInputContainer>
              <Label htmlFor="oauth-email">{activeProvider.name} Email</Label>
              <Input
                id="oauth-email"
                type="email"
                required
                value={oauthEmail}
                onChange={(e) => setOauthEmail(e.target.value)}
              />
            </LabelInputContainer>

            <LabelInputContainer>
              <Label htmlFor="oauth-company">Organization / Brand</Label>
              <Input
                id="oauth-company"
                type="text"
                value={oauthCompany}
                onChange={(e) => setOauthCompany(e.target.value)}
              />
            </LabelInputContainer>

            <button
              type="submit"
              disabled={isSubmitting || isConnected}
              className="group/btn relative block h-10 w-full rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_#27272a_inset,0px_-1px_0px_0px_#27272a_inset] text-sm cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Connecting...' : `${activeProvider.buttonLabel} →`}
              <BottomGradient />
            </button>
          </form>
        </div>
      </div>,
      document.body
    );

  return (
    <>
      <div className="flex flex-col space-y-3">
        {OAUTH_PROVIDERS.map((provider) => {
          const Icon = provider.Icon;
          return (
            <button
              key={provider.id}
              type="button"
              disabled={disabled}
              onClick={() => openProviderModal(provider)}
              className="group/btn shadow-input relative flex h-10 w-full items-center justify-start space-x-2 rounded-md bg-gray-50 px-4 font-medium text-black dark:bg-zinc-900 dark:shadow-[0px_0px_1px_1px_#262626] cursor-pointer disabled:opacity-60"
            >
              <Icon className="h-4 w-4 text-neutral-800 dark:text-neutral-300" />
              <span className="text-sm text-neutral-700 dark:text-neutral-300">
                {provider.buttonLabel}
              </span>
              <BottomGradient />
            </button>
          );
        })}
      </div>
      {providerModal}
    </>
  );
}
