import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  IconAlertTriangle,
  IconBrandGithub,
  IconBrandGoogle,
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
  const [providerConfig, setProviderConfig] = useState({
    providers: { google: false, github: false },
    simulatedFallback: true,
    loaded: false,
  });
  const [redirectingProvider, setRedirectingProvider] = useState('');
  const [oauthInlineError, setOauthInlineError] = useState('');
  const navTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    api.auth
      .getOAuthProviders()
      .then((res) => {
        if (!active || !res?.providers) return;
        setProviderConfig({
          providers: {
            google: Boolean(res.providers.google),
            github: Boolean(res.providers.github),
          },
          simulatedFallback: Boolean(res.simulatedFallback),
          loaded: true,
        });
      })
      .catch(() => {});

    return () => {
      active = false;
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
    setOauthInlineError('');

    // When real OAuth keys are configured on the backend, redirect straight to Google / GitHub consent
    if (providerConfig.providers?.[provider.id]) {
      setRedirectingProvider(provider.id);
      const fromPath = location.state?.from || '';
      window.location.assign(api.auth.getOAuthStartUrl(provider.id, { role, from: fromPath }));
      return;
    }

    if (providerConfig.loaded && !providerConfig.simulatedFallback) {
      setOauthInlineError(
        `${provider.name} OAuth is not configured on the server yet. Add ${provider.id.toUpperCase()}_CLIENT_ID and ${provider.id.toUpperCase()}_CLIENT_SECRET to enable it.`
      );
      return;
    }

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
        className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#111112]/75 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-label={`Continue with ${activeProvider.name}`}
      >
        <div className="relative w-full max-w-md rounded-2xl bg-sidebar/95 border border-subtle p-6 sm:p-8 shadow-2xl font-sans">
          <button
            type="button"
            onClick={modal.close}
            className="absolute top-5 right-5 text-ink-secondary hover:text-ink-primary cursor-pointer"
            aria-label="Close social sign in dialog"
          >
            <IconX className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-surface border border-subtle flex items-center justify-center text-brand-deep shrink-0">
              <activeProvider.Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-display text-ink-primary">
                {activeProvider.buttonLabel}
              </h3>
              <p className="text-xs text-ink-secondary">
                {autoDetectRole ? (
                  'Signing in with your existing account role'
                ) : (
                  <>
                    Connecting account as <strong className="font-semibold text-brand-deep">{roleLabel}</strong>
                  </>
                )}
              </p>
            </div>
          </div>

          {modal.state.error && (
            <div className="mb-4 p-2.5 rounded-xl bg-status-danger/15 border border-status-danger/35 text-coral-ink text-xs flex items-center gap-2">
              <IconAlertTriangle className="w-4 h-4 shrink-0" />
              <span>{modal.state.error}</span>
            </div>
          )}

          {isConnected && (
            <div className="mb-4 p-2.5 rounded-xl bg-brand/15 border border-brand/40 text-brand-deep text-xs flex items-center gap-2">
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
              className="relative block h-10 w-full rounded-xl bg-brand hover:bg-brand-hover font-semibold text-on-brand text-sm cursor-pointer disabled:opacity-60 transition-colors"
            >
              {isSubmitting ? 'Connecting...' : `${activeProvider.buttonLabel} →`}
            </button>
          </form>
        </div>
      </div>,
      document.body
    );

  return (
    <>
      <div className="flex flex-col space-y-3">
        {oauthInlineError && (
          <div className="p-2.5 rounded-xl bg-status-danger/15 border border-status-danger/35 text-coral-ink text-xs flex items-center gap-2 font-sans">
            <IconAlertTriangle className="w-4 h-4 shrink-0" />
            <span>{oauthInlineError}</span>
          </div>
        )}
        {OAUTH_PROVIDERS.map((provider) => {
          const Icon = provider.Icon;
          const isRealConfigured = Boolean(providerConfig.providers?.[provider.id]);
          const isRedirecting = redirectingProvider === provider.id;
          return (
            <button
              key={provider.id}
              type="button"
              disabled={disabled || Boolean(redirectingProvider)}
              onClick={() => openProviderModal(provider)}
              className="group/btn relative flex h-10 w-full items-center justify-between rounded-xl bg-app hover:bg-surface border border-subtle hover:border-brand/50 px-4 font-medium text-ink-primary cursor-pointer disabled:opacity-60 transition-colors"
            >
              <span className="flex items-center space-x-2">
                <Icon className="h-4 w-4 text-brand-deep" />
                <span className="text-sm text-ink-secondary group-hover/btn:text-ink-primary">
                  {isRedirecting ? `Redirecting to ${provider.name}...` : provider.buttonLabel}
                </span>
              </span>
              {providerConfig.loaded && !isRealConfigured && providerConfig.simulatedFallback && (
                <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                  Dev Preview
                </span>
              )}
              <BottomGradient />
            </button>
          );
        })}
      </div>
      {providerModal}
    </>
  );
}
