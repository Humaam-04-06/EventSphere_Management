import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBuilding,
  faCircleCheck,
  faClock,
  faLayerGroup,
  faLock,
  faMicrochip,
  faPaperPlane,
  faRotateRight,
  faStore,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';
import { bootstrapAuthSession, useAuthSession } from '../lib/auth';
import { onExhibitorChanged, onUsersChanged } from '../lib/socket';
import { prefetchRoute } from '../lib/prefetch';

const INDUSTRY_CATEGORIES = [
  'Robotics & AI',
  'Humanoid & Quadruped Robotics',
  'Autonomous Mobility',
  'AI Silicon & Compute',
  'Defense & Surgical',
  'Cloud Infrastructure',
  'Enterprise Hardware',
];

const HALL_OPTIONS = [
  'Hall A (Robotics)',
  'Hall B (Autonomous Mobility)',
  'Hall C (Edge AI)',
  'Hall D (Innovation & Mixed Tech)',
];

const TIER_OPTIONS = [
  'Startup Pod (10x10)',
  'Standard Inline (10x10)',
  'Corner Pavilion (15x15)',
  'Gold Pavilion',
  'Grand Island (20x20)',
];

const CUSTOM_EXPO_OPTION = '__custom__';
const CUSTOM_CATEGORY_OPTION = '__custom_category__';

export default function BecomeExhibitorPage() {
  const navigate = useNavigate();
  const { authenticated, resolved, user } = useAuthSession();

  const [loadingApp, setLoadingApp] = useState(true);
  const [myApplication, setMyApplication] = useState(null);
  const [expos, setExpos] = useState([
    { id: 'expo-robotics-2026', title: 'World Robotics & Autonomous Systems Expo 2026' },
  ]);
  const exposRef = useRef(expos);
  const [reviseMode, setReviseMode] = useState(false);

  const [form, setForm] = useState({
    expoId: 'expo-robotics-2026',
    customExpoTitle: '',
    company: '',
    contact: '',
    email: '',
    city: '',
    country: '',
    website: '',
    category: INDUSTRY_CATEGORIES[0],
    customCategory: '',
    hall: HALL_OPTIONS[0],
    tier: TIER_OPTIONS[3],
    productsText: '',
    description: '',
    complianceAccepted: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const populateFormFromRecord = useCallback(
    (record, catalog = exposRef.current) => {
      const matchedCatalogExpo = record?.expoId
        ? catalog.find((ex) => (ex.id || ex._id) === record.expoId)
        : null;
      const isCustomStored = Boolean(record?.expoTitle && !matchedCatalogExpo);
      const isCustomCat = Boolean(
        record?.category && !INDUSTRY_CATEGORIES.includes(record.category)
      );

      setForm((prev) => ({
        ...prev,
        expoId: isCustomStored ? CUSTOM_EXPO_OPTION : record?.expoId || prev.expoId,
        customExpoTitle: isCustomStored ? record.expoTitle : prev.customExpoTitle,
        company: record?.company || user?.company || prev.company,
        contact: record?.contact || user?.name || prev.contact,
        email: record?.email || user?.email || prev.email,
        city: record?.city || prev.city,
        country: record?.country || prev.country,
        website: record?.website || prev.website,
        category: isCustomCat ? CUSTOM_CATEGORY_OPTION : record?.category || prev.category,
        customCategory: isCustomCat ? record.category : prev.customCategory,
        hall: record?.hall || prev.hall,
        tier: record?.tier || prev.tier,
        productsText: Array.isArray(record?.products)
          ? record.products.join(', ')
          : prev.productsText,
        description: record?.description || prev.description,
        complianceAccepted: false,
      }));
    },
    [user?.company, user?.email, user?.name]
  );

  const loadApplicationState = useCallback(async () => {
    try {
      const [mineRes, expoRes] = await Promise.all([
        api.exhibitors.getMine(),
        api.expos.getAll().catch(() => null),
      ]);
      const loadedExpos =
        expoRes?.success && Array.isArray(expoRes.data) && expoRes.data.length > 0
          ? expoRes.data
          : exposRef.current;
      if (expoRes?.success && Array.isArray(expoRes.data) && expoRes.data.length > 0) {
        exposRef.current = loadedExpos;
        setExpos(loadedExpos);
      }
      if (mineRes?.success) {
        setMyApplication(mineRes.data || null);
        populateFormFromRecord(mineRes.data || null, loadedExpos);
      }
    } catch {
      // Keep default form state if transient network failure occurs
    } finally {
      setLoadingApp(false);
    }
  }, [populateFormFromRecord]);

  useEffect(() => {
    if (!resolved || !authenticated) return;
    loadApplicationState();
  }, [resolved, authenticated, loadApplicationState]);

  useEffect(() => {
    if (!authenticated) return;
    const unsubExh = onExhibitorChanged(() => {
      loadApplicationState();
      bootstrapAuthSession({ force: true }).catch(() => {});
    });
    const unsubUsers = onUsersChanged(() => {
      bootstrapAuthSession({ force: true }).catch(() => {});
    });
    return () => {
      unsubExh();
      unsubUsers();
    };
  }, [authenticated, loadApplicationState]);

  const parsedProducts = form.productsText
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitSuccess('');

    const isCustomExpo = form.expoId === CUSTOM_EXPO_OPTION;
    const customExpoName = form.customExpoTitle.trim();
    if (isCustomExpo && customExpoName.length < 3) {
      setErrorMessage('Please enter your custom Expo or Summit name (at least 3 characters).');
      return;
    }
    const isCustomCategory = form.category === CUSTOM_CATEGORY_OPTION;
    const customCategoryName = form.customCategory.trim();
    if (isCustomCategory && customCategoryName.length < 2) {
      setErrorMessage('Please enter your custom Industry Sector (at least 2 characters).');
      return;
    }
    if (form.company.trim().length < 2) {
      setErrorMessage('Please enter your company or organization name.');
      return;
    }
    if (form.contact.trim().length < 2) {
      setErrorMessage('Please provide the primary contact full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrorMessage('Please enter a valid business contact email.');
      return;
    }
    if (!form.city.trim() || !form.country.trim()) {
      setErrorMessage('Headquarters city and country are required.');
      return;
    }
    if (parsedProducts.length === 0) {
      setErrorMessage('List at least one product, hardware unit, or system you plan to showcase.');
      return;
    }
    if (form.description.trim().length < 20) {
      setErrorMessage('Please enter a company & showcase description of at least 20 characters.');
      return;
    }
    if (!form.complianceAccepted) {
      setErrorMessage('Please confirm the exhibitor safety & terms agreement to continue.');
      return;
    }

    const selectedExpo = isCustomExpo
      ? null
      : expos.find((ex) => (ex.id || ex._id) === form.expoId) || expos[0];
    const resolvedExpoId = isCustomExpo
      ? `custom-${customExpoName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'expo'}`
      : selectedExpo?.id || selectedExpo?._id || form.expoId;
    const resolvedExpoTitle = isCustomExpo
      ? customExpoName
      : selectedExpo?.title || 'World Robotics & Autonomous Systems Expo 2026';

    setSubmitting(true);
    try {
      const res = await api.exhibitors.apply({
        expoId: resolvedExpoId,
        expoTitle: resolvedExpoTitle,
        company: form.company.trim(),
        contact: form.contact.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        country: form.country.trim(),
        website: form.website.trim(),
        category: isCustomCategory ? customCategoryName : form.category,
        hall: form.hall,
        tier: form.tier,
        products: parsedProducts,
        description: form.description.trim(),
        complianceAccepted: true,
      });

      if (!res?.success || !res?.data) {
        setErrorMessage(res?.message || 'Unable to submit exhibitor application.');
        return;
      }

      setMyApplication(res.data);
      setReviseMode(false);
      setSubmitSuccess('Your exhibitor application was submitted and sent to the organizer review queue.');
    } catch {
      setErrorMessage('Unable to reach EventSphere servers. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenApprovedPortal = async () => {
    await bootstrapAuthSession({ force: true }).catch(() => {});
    navigate('/dashboard/exhibitor');
  };

  const showForm =
    authenticated &&
    user?.role !== 'admin' &&
    (!myApplication || (myApplication.status === 'rejected' && reviseMode));

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="relative max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sidebar border border-subtle shadow-sm mb-4">
            <FontAwesomeIcon icon={faStore} className="w-3.5 h-3.5 text-brand-deep" />
            <span className="text-xs font-sans font-medium text-ink-secondary">
              Exhibitor Partner Onboarding
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold font-display text-ink-primary tracking-tight">
            Become an{' '}
            <span className="text-brand-deep">Exhibitor</span>
          </h1>

          <p className="mt-3 text-sm md:text-base text-ink-secondary max-w-2xl mx-auto font-sans leading-relaxed">
            Submit your organization details and showcase lineup for organizer approval. Once approved, your account upgrades to unlock live floor plan booth booking and lead capture tools.
          </p>
        </div>

        {/* Auth Loading State */}
        {(!resolved || (authenticated && loadingApp)) && (
          <div className="p-8 rounded-2xl bg-sidebar border border-subtle text-center text-xs font-sans text-ink-secondary">
            Checking account and exhibitor application status...
          </div>
        )}

        {/* Unauthenticated Sign-In Required Card */}
        {resolved && !authenticated && (
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-10 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-subtle/60">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-brand/15 border border-brand/30 flex items-center justify-center text-brand-deep shrink-0">
                  <FontAwesomeIcon icon={faLock} className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold font-display text-ink-primary">
                    Sign In to Submit Your Exhibitor Request
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-secondary font-sans mt-1">
                    Applications stay linked to your EventSphere account so you can track approval status and unlock Exhibitor tools automatically.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {[
                { step: '01', title: 'Sign In or Sign Up', desc: 'Use an EventSphere account or create one in under a minute.' },
                { step: '02', title: 'Submit Details', desc: 'Complete the compulsory company, hall, tier, and product showcase form.' },
                { step: '03', title: 'Organizer Approval', desc: 'Admins review your request and unlock booth reservation upon approval.' },
              ].map((item) => (
                <div key={item.step} className="p-4 rounded-2xl bg-app border border-subtle">
                  <span className="text-xs font-mono font-bold text-brand-deep block mb-1">
                    STEP {item.step}
                  </span>
                  <h3 className="text-sm font-bold font-display text-ink-primary mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-ink-secondary font-sans leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/login"
                state={{ from: '/become-exhibitor' }}
                onMouseEnter={() => prefetchRoute('/login')}
                className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans font-semibold text-xs sm:text-sm transition-all flex items-center gap-2 shadow-sm"
              >
                <span>Sign In to Apply</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/register"
                state={{ from: '/become-exhibitor' }}
                onMouseEnter={() => prefetchRoute('/register')}
                className="px-6 py-3 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-ink-primary font-sans font-semibold text-xs sm:text-sm transition-colors"
              >
                Create Account First
              </Link>
            </div>
          </div>
        )}

        {/* Organizer Notice if Admin Visits This Page */}
        {resolved && authenticated && user?.role === 'admin' && (
          <div className="rounded-2xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold font-display text-ink-primary">
                Signed in as Organizer / Admin
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary font-sans mt-1">
                Review incoming exhibitor applications, approve companies, or issue rejection reasons from the Organizer Command Center.
              </p>
            </div>
            <Link
              to="/dashboard/organizer"
              className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-all inline-flex items-center gap-2 shrink-0"
            >
              <span>Open Organizer Dashboard</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
            </Link>
          </div>
        )}

        {/* Existing Application Status Cards (Pending / Flagged / Approved / Rejected) */}
        {resolved && authenticated && !loadingApp && user?.role !== 'admin' && myApplication && !reviseMode && (
          <div className="space-y-6">
            {submitSuccess && (
              <div className="p-4 rounded-xl bg-status-available/15 border border-status-available text-brand-deep text-xs sm:text-sm font-sans flex items-center gap-2.5">
                <FontAwesomeIcon icon={faCircleCheck} className="w-4 h-4 shrink-0" />
                <span>{submitSuccess}</span>
              </div>
            )}

            <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-subtle/60">
                <div>
                  <span className="text-[11px] font-sans uppercase tracking-wider text-ink-secondary block mb-1">
                    Submitted Organization
                  </span>
                  <h2 className="text-2xl font-bold font-display text-ink-primary">
                    {myApplication.company}
                  </h2>
                  <p className="text-xs text-ink-secondary font-sans mt-1">
                    {myApplication.expoTitle} • {myApplication.hall} • {myApplication.tier}
                  </p>
                </div>

                {myApplication.status === 'approved' ? (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-status-available/15 border border-status-available text-brand-deep text-xs font-sans font-semibold self-start sm:self-center">
                    <FontAwesomeIcon icon={faCircleCheck} />
                    <span>Approved Exhibitor</span>
                  </span>
                ) : myApplication.status === 'rejected' ? (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-status-danger/15 border border-status-danger text-coral-ink text-xs font-sans font-semibold self-start sm:self-center">
                    <FontAwesomeIcon icon={faTriangleExclamation} />
                    <span>Application Rejected</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-status-pending/15 border border-status-pending text-bronze-ink text-xs font-sans font-semibold self-start sm:self-center">
                    <FontAwesomeIcon icon={faClock} />
                    <span>Pending Admin Review</span>
                  </span>
                )}
              </div>

              {/* Rejected Feedback Callout */}
              {myApplication.status === 'rejected' && (
                <div className="mb-6 p-4 rounded-2xl bg-status-danger/10 border border-status-danger/40">
                  <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-coral-ink mb-1.5">
                    <FontAwesomeIcon icon={faTriangleExclamation} />
                    <span>Organizer Rejection Reason</span>
                  </div>
                  <p className="text-sm font-sans text-ink-primary leading-relaxed">
                    {myApplication.rejectionReason || 'No reason details provided by organizer.'}
                  </p>
                </div>
              )}

              {/* Summary Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-xs font-sans">
                <div className="p-4 rounded-2xl bg-app border border-subtle">
                  <span className="text-ink-secondary block mb-1">Primary Contact</span>
                  <span className="text-sm font-semibold text-ink-primary block">{myApplication.contact}</span>
                  <span className="text-ink-muted">{myApplication.email}</span>
                </div>
                <div className="p-4 rounded-2xl bg-app border border-subtle">
                  <span className="text-ink-secondary block mb-1">Sector &amp; Floor Assignment</span>
                  <span className="text-sm font-semibold text-ink-primary block">{myApplication.category}</span>
                  <span className="text-brand-deep font-mono">{myApplication.booth || 'Pending Allocation'}</span>
                </div>
              </div>

              {Array.isArray(myApplication.products) && myApplication.products.length > 0 && (
                <div className="mb-6">
                  <span className="text-xs font-sans font-semibold text-ink-secondary block mb-2">
                    Submitted Showcase Products
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {myApplication.products.map((prod, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-lg bg-app border border-subtle text-xs font-sans text-ink-primary"
                      >
                        {prod}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Footer */}
              <div className="pt-5 border-t border-subtle/60 flex flex-wrap items-center gap-3">
                {myApplication.status === 'approved' && (
                  <>
                    <button
                      type="button"
                      onClick={handleOpenApprovedPortal}
                      className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-all cursor-pointer inline-flex items-center gap-2"
                    >
                      <span>Open Exhibitor Portal</span>
                      <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
                    </button>
                    <Link
                      to="/floor-plan"
                      className="px-5 py-2.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-ink-primary text-xs font-sans font-semibold transition-colors"
                    >
                      Book Floor Booth →
                    </Link>
                  </>
                )}

                {myApplication.status === 'rejected' && (
                  <button
                    type="button"
                    onClick={() => {
                      populateFormFromRecord(myApplication);
                      setReviseMode(true);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-all cursor-pointer inline-flex items-center gap-2"
                  >
                    <FontAwesomeIcon icon={faRotateRight} className="w-3.5 h-3.5" />
                    <span>Revise &amp; Resubmit Application</span>
                  </button>
                )}

                {(myApplication.status === 'pending' || myApplication.status === 'flagged') && (
                  <Link
                    to="/dashboard/attendee"
                    className="px-5 py-2.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-ink-primary text-xs font-sans font-semibold transition-colors"
                  >
                    Return to Attendee Dashboard
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Compulsory Exhibitor Application Form */}
        {resolved && showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-9 shadow-2xl space-y-7"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-subtle/60">
              <div>
                <h2 className="text-xl font-bold font-display text-ink-primary">
                  {reviseMode ? 'Revise Exhibitor Application' : 'Exhibitor Application Form'}
                </h2>
                <p className="text-xs text-ink-secondary font-sans mt-0.5">
                  All fields marked with <span className="text-coral-ink font-bold">*</span> are compulsory for organizer vetting.
                </p>
              </div>
              {reviseMode && (
                <button
                  type="button"
                  onClick={() => setReviseMode(false)}
                  className="text-xs font-sans text-ink-secondary hover:text-ink-primary underline self-start cursor-pointer"
                >
                  Cancel Revision
                </button>
              )}
            </div>

            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-status-danger/15 border border-status-danger/40 text-coral-ink text-xs font-sans flex items-center gap-2">
                <FontAwesomeIcon icon={faTriangleExclamation} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Group 1: Organization Identity */}
            <div>
              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-brand-deep mb-4 flex items-center gap-2">
                <FontAwesomeIcon icon={faBuilding} />
                <span>1. Expo &amp; Organization Identity</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                <div className="sm:col-span-2">
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Target Expo / Summit <span className="text-coral-ink">*</span>
                  </label>
                  <select
                    value={form.expoId}
                    onChange={(e) => setForm((p) => ({ ...p, expoId: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  >
                    {expos.map((ex) => {
                      const val = ex.id || ex._id;
                      return (
                        <option key={val} value={val}>
                          {ex.title}
                        </option>
                      );
                    })}
                    <option value={CUSTOM_EXPO_OPTION}>
                      Other / Write Custom Expo or Summit...
                    </option>
                  </select>

                  {form.expoId === CUSTOM_EXPO_OPTION && (
                    <div className="mt-2.5">
                      <label className="block text-ink-secondary font-medium mb-1">
                        Custom Expo / Summit Name <span className="text-coral-ink">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.customExpoTitle}
                        onChange={(e) => setForm((p) => ({ ...p, customExpoTitle: e.target.value }))}
                        placeholder="e.g. Global CleanTech Innovation Expo 2027"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-brand/60 text-ink-primary focus:outline-none focus:border-brand"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Company / Organization Name <span className="text-coral-ink">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.company}
                    onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                    placeholder="e.g. Hyperion Robotics Inc."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Primary Contact Full Name <span className="text-coral-ink">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.contact}
                    onChange={(e) => setForm((p) => ({ ...p, contact: e.target.value }))}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Business Email <span className="text-coral-ink">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="partners@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Company Website (Optional)
                  </label>
                  <input
                    type="url"
                    value={form.website}
                    onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                    placeholder="https://company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Headquarters City <span className="text-coral-ink">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    placeholder="e.g. San Francisco, CA"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Country <span className="text-coral-ink">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.country}
                    onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
                    placeholder="e.g. United States"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  />
                </div>
              </div>
            </div>

            {/* Group 2: Showcase & Floor Preferences */}
            <div>
              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-brand-deep mb-4 flex items-center gap-2">
                <FontAwesomeIcon icon={faLayerGroup} />
                <span>2. Sector &amp; Floor Space Requirements</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-sans">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Industry Sector <span className="text-coral-ink">*</span>
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      setForm((p) => ({
                        ...p,
                        category: nextCat,
                        hall:
                          nextCat === CUSTOM_CATEGORY_OPTION
                            ? 'Hall D (Innovation & Mixed Tech)'
                            : p.hall,
                      }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  >
                    {INDUSTRY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value={CUSTOM_CATEGORY_OPTION}>
                      Other / Custom Sector...
                    </option>
                  </select>

                  {form.category === CUSTOM_CATEGORY_OPTION && (
                    <div className="mt-2.5">
                      <label className="block text-ink-secondary font-medium mb-1">
                        Custom Industry Sector <span className="text-coral-ink">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.customCategory}
                        onChange={(e) => setForm((p) => ({ ...p, customCategory: e.target.value }))}
                        placeholder="e.g. CleanTech & Energy Systems"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-brand/60 text-ink-primary focus:outline-none focus:border-brand"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Preferred Expo Hall <span className="text-coral-ink">*</span>
                  </label>
                  <select
                    value={form.hall}
                    onChange={(e) => setForm((p) => ({ ...p, hall: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  >
                    {HALL_OPTIONS.map((hall) => (
                      <option key={hall} value={hall}>
                        {hall}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Requested Booth Package <span className="text-coral-ink">*</span>
                  </label>
                  <select
                    value={form.tier}
                    onChange={(e) => setForm((p) => ({ ...p, tier: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  >
                    {TIER_OPTIONS.map((tier) => (
                      <option key={tier} value={tier}>
                        {tier}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Group 3: Products & Pitch */}
            <div>
              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-brand-deep mb-4 flex items-center gap-2">
                <FontAwesomeIcon icon={faMicrochip} />
                <span>3. Product Lineup &amp; Technical Showcase</span>
              </h3>

              <div className="space-y-4 text-xs font-sans">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1.5">
                    Products / Systems to Demonstrate (comma-separated) <span className="text-coral-ink">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.productsText}
                    onChange={(e) => setForm((p) => ({ ...p, productsText: e.target.value }))}
                    placeholder="e.g. Autonomous AMR-X2, Fleet OS v4, Dual-Arm Pick Cell"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-ink-secondary font-medium">
                      Company &amp; Exhibition Showcase Description <span className="text-coral-ink">*</span>
                    </label>
                    <span
                      className={`font-mono text-[11px] ${
                        form.description.trim().length >= 20 ? 'text-brand-deep' : 'text-ink-muted'
                      }`}
                    >
                      {form.description.trim().length} / 20 min chars
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Describe what live hardware or software demos attendees will experience at your booth..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  />
                </div>

                <label className="flex items-start gap-3 p-3.5 rounded-xl bg-app border border-subtle cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.complianceAccepted}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, complianceAccepted: e.target.checked }))
                    }
                    className="mt-0.5 accent-brand"
                  />
                  <span className="text-xs text-ink-secondary leading-relaxed">
                    I confirm our business details are accurate and our team agrees to EventSphere safety inspection, exhibitor compliance, and booth allocation rules. <span className="text-coral-ink font-bold">*</span>
                  </span>
                </label>
              </div>
            </div>

            {/* Submit Bar */}
            <div className="pt-4 border-t border-subtle/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-sans text-ink-muted">
                Signed in as <strong className="text-ink-primary">{user?.email}</strong>
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-50 text-on-brand font-sans font-semibold text-xs sm:text-sm transition-all cursor-pointer inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <FontAwesomeIcon icon={faPaperPlane} className="w-3.5 h-3.5" />
                <span>
                  {submitting
                    ? 'Submitting Application...'
                    : reviseMode
                    ? 'Resubmit Exhibitor Application'
                    : 'Submit Exhibitor Request'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
