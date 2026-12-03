import nodemailer from 'nodemailer';

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const isSmtpConfigured = (env = process.env) =>
  Boolean(env?.SMTP_HOST && env?.SMTP_USER && env?.SMTP_PASS);

export const resolveClientBaseUrl = (env = process.env) => {
  const firstClient = String(env?.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim())
    .find(Boolean);
  if (firstClient) return firstClient.replace(/\/+$/, '');
  if (env?.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (env?.VERCEL_URL) {
    return `https://${env.VERCEL_URL}`;
  }
  return 'http://localhost:5173';
};

export const createMailTransporter = (env = process.env) => {
  if (!isSmtpConfigured(env)) return null;
  const port = Number(env.SMTP_PORT) || 587;
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 8000,
  });
};

/**
 * Shared EventSphere Dark-Olive + Acid-Lime responsive HTML email wrapper.
 */
export const renderEventSphereEmailLayout = ({
  preheader = 'EventSphere Management OS',
  badgeLabel = 'EVENTSPHERE OS',
  headline,
  subtitle = '',
  bodyHtml,
  ctaLabel = '',
  ctaUrl = '',
  footerNote = 'EventSphere Management OS • Real-Time Expo & Trade Show Platform',
}) => {
  const safePreheader = escapeHtml(preheader);
  const safeBadge = escapeHtml(badgeLabel);
  const safeHeadline = escapeHtml(headline);
  const safeSubtitle = escapeHtml(subtitle);
  const safeFooter = escapeHtml(footerNote);
  const safeCtaLabel = escapeHtml(ctaLabel);
  const safeCtaUrl = escapeHtml(ctaUrl);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeHeadline}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#111112;color:#f4f4ed;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${safePreheader}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#111112;padding:32px 14px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background-color:#1f2319;border:1px solid #3b3c38;border-radius:20px;overflow:hidden;">
            <!-- Header Bar -->
            <tr>
              <td style="padding:22px 28px;background-color:#282c20;border-bottom:1px solid #3b3c38;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td align="left" style="vertical-align:middle;">
                      <span style="display:inline-block;width:12px;height:12px;border-radius:4px;background-color:#d2ff00;vertical-align:middle;margin-right:10px;"></span>
                      <span style="font-size:16px;font-weight:700;letter-spacing:0.04em;color:#f4f4ed;vertical-align:middle;">EventSphere</span>
                    </td>
                    <td align="right" style="vertical-align:middle;">
                      <span style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#343a26;border:1px solid #3b3c38;font-size:10px;font-weight:700;letter-spacing:0.12em;color:#d2ff00;text-transform:uppercase;">${safeBadge}</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Main Content -->
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 8px 0;font-size:22px;line-height:1.3;font-weight:700;color:#f4f4ed;">${safeHeadline}</h1>
                ${safeSubtitle ? `<p style="margin:0 0 20px 0;font-size:14px;line-height:1.55;color:#dde1d2;">${safeSubtitle}</p>` : ''}
                ${bodyHtml}
                ${
                  safeCtaLabel && safeCtaUrl
                    ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:24px;">
                        <tr>
                          <td align="center" style="border-radius:999px;background-color:#d2ff00;">
                            <a href="${safeCtaUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 24px;font-size:13px;font-weight:700;color:#1f2319;text-decoration:none;border-radius:999px;">${safeCtaLabel} &rarr;</a>
                          </td>
                        </tr>
                      </table>`
                    : ''
                }
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:18px 28px;background-color:#171a13;border-top:1px solid #3b3c38;">
                <p style="margin:0;font-size:11px;line-height:1.5;color:#b9bbad;">${safeFooter}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
};

export const buildWelcomeEmail = ({
  name = 'Delegate',
  role = 'attendee',
  provider = 'local',
  badgePassId = '',
  portalUrl = '',
}) => {
  const safeName = escapeHtml(name || 'Delegate');
  const roleLabel =
    role === 'admin' ? 'Organizer Admin' : role === 'exhibitor' ? 'Exhibitor Partner' : 'Expo Attendee';
  const safeRole = escapeHtml(roleLabel);
  const providerLabel =
    provider === 'google'
      ? 'Google OAuth'
      : provider === 'github'
      ? 'GitHub OAuth'
      : 'Email & Password';
  const safeBadge = escapeHtml(badgePassId || 'Active Digital Badge');
  const baseUrl = portalUrl || resolveClientBaseUrl();
  const dashboardRoute =
    role === 'admin'
      ? '/dashboard/organizer'
      : role === 'exhibitor'
      ? '/dashboard/exhibitor'
      : '/dashboard/attendee';
  const targetUrl = `${baseUrl}${dashboardRoute}`;

  const bodyHtml = `
    <div style="background-color:#282c20;border:1px solid #3b3c38;border-radius:14px;padding:18px;margin-bottom:18px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:13px;line-height:1.6;">
        <tr>
          <td style="color:#b9bbad;padding:3px 0;">Account Tier</td>
          <td align="right" style="color:#d2ff00;font-weight:700;padding:3px 0;">${safeRole}</td>
        </tr>
        <tr>
          <td style="color:#b9bbad;padding:3px 0;">Sign-In Method</td>
          <td align="right" style="color:#f4f4ed;padding:3px 0;">${escapeHtml(providerLabel)}</td>
        </tr>
        <tr>
          <td style="color:#b9bbad;padding:3px 0;">Badge Pass ID</td>
          <td align="right" style="color:#ff8a33;font-family:'JetBrains Mono',Consolas,monospace;font-weight:700;padding:3px 0;">#${safeBadge}</td>
        </tr>
      </table>
    </div>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#dde1d2;">
      Hi ${safeName}, your workspace is ready. You can access interactive floor plans, register for summit sessions, manage your digital pass, and message exhibitors or organizers in real time.
    </p>`;

  const html = renderEventSphereEmailLayout({
    preheader: `Welcome to EventSphere, ${name || 'Delegate'} — your ${roleLabel} pass is active.`,
    badgeLabel: 'WELCOME PASS',
    headline: `Welcome to EventSphere, ${name || 'Delegate'}`,
    subtitle: 'Your EventSphere account is active and synchronized with the Expo OS.',
    bodyHtml,
    ctaLabel: 'Open Your Dashboard',
    ctaUrl: targetUrl,
  });

  const text = `Welcome to EventSphere, ${name || 'Delegate'}!\nAccount Tier: ${roleLabel}\nSign-In Method: ${providerLabel}\nBadge Pass ID: #${badgePassId || 'Active'}\n\nOpen your dashboard: ${targetUrl}`;

  return {
    subject: 'Welcome to EventSphere — Your Expo Account Is Ready',
    html,
    text,
  };
};

export const buildPasswordResetEmail = ({ name = '', resetCode, loginUrl = '' }) => {
  const safeCode = escapeHtml(resetCode);
  const greeting = name ? `Hi ${escapeHtml(name)}, use` : 'Use';
  const targetUrl = loginUrl || `${resolveClientBaseUrl()}/login`;

  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-size:13px;line-height:1.6;color:#dde1d2;">
      ${greeting} the 6-digit security verification code below to reset your EventSphere password. This code expires in <strong style="color:#ff8a33;">15 minutes</strong>.
    </p>
    <div style="background-color:#111112;border:1px solid #d2ff00;border-radius:14px;padding:18px;text-align:center;margin:16px 0;">
      <span style="display:block;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#b9bbad;margin-bottom:6px;">VERIFICATION CODE</span>
      <span style="display:inline-block;font-family:'JetBrains Mono',Consolas,monospace;font-size:28px;font-weight:700;letter-spacing:0.24em;color:#d2ff00;">${safeCode}</span>
    </div>
    <p style="margin:0;font-size:12px;line-height:1.55;color:#b9bbad;">
      If you did not request a password reset, you can safely ignore this message — your existing password remains unchanged.
    </p>`;

  const html = renderEventSphereEmailLayout({
    preheader: `Your EventSphere password reset code is ${resetCode} (expires in 15 minutes).`,
    badgeLabel: 'SECURITY RECOVERY',
    headline: 'Reset Your Password',
    subtitle: 'One-time 15-minute verification code for your EventSphere account.',
    bodyHtml,
    ctaLabel: 'Return to Sign In',
    ctaUrl: targetUrl,
  });

  const text = `EventSphere Password Recovery\n\nYour 6-digit verification code is: ${resetCode}\nIt expires in 15 minutes.\n\nSign in: ${targetUrl}`;

  return {
    subject: 'EventSphere Password Reset Code (Expires in 15 Min)',
    html,
    text,
  };
};

export const buildPasswordChangedEmail = ({ name = '', loginUrl = '' }) => {
  const targetUrl = loginUrl || `${resolveClientBaseUrl()}/login`;
  const greeting = name ? `Hi ${escapeHtml(name)}, your` : 'Your';

  const bodyHtml = `
    <div style="background-color:#282c20;border:1px solid #3b3c38;border-radius:14px;padding:16px;">
      <p style="margin:0;font-size:13px;line-height:1.6;color:#dde1d2;">
        ${greeting} EventSphere password was just updated and encrypted. You can now sign in with your new credentials.
      </p>
    </div>`;

  const html = renderEventSphereEmailLayout({
    preheader: 'Your EventSphere account password was updated successfully.',
    badgeLabel: 'PASSWORD UPDATED',
    headline: 'Password Changed Successfully',
    subtitle: 'Account security notice from EventSphere Command.',
    bodyHtml,
    ctaLabel: 'Sign In Now',
    ctaUrl: targetUrl,
  });

  const text = `Your EventSphere password has been updated successfully.\nSign in at: ${targetUrl}`;

  return {
    subject: 'EventSphere Security Alert — Password Updated',
    html,
    text,
  };
};

const sendTemplatedMail = async (toEmail, template, { env = process.env, transporter = null } = {}) => {
  const activeTransporter = transporter || createMailTransporter(env);
  if (!activeTransporter || !toEmail) {
    return false;
  }
  await activeTransporter.sendMail({
    from: env.SMTP_FROM || `EventSphere <${env.SMTP_USER}>`,
    to: toEmail,
    subject: template.subject,
    text: template.text,
    html: template.html,
  });
  return true;
};

export const sendWelcomeEmail = async (params, opts) => {
  const template = buildWelcomeEmail(params);
  return sendTemplatedMail(params.to, template, opts);
};

export const sendPasswordResetEmail = async (params, opts) => {
  const template = buildPasswordResetEmail(params);
  return sendTemplatedMail(params.to, template, opts);
};

export const sendPasswordChangedEmail = async (params, opts) => {
  const template = buildPasswordChangedEmail(params);
  return sendTemplatedMail(params.to, template, opts);
};
