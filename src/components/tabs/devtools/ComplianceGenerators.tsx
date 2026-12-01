import React, { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  Cookie,
  Copy,
  Download,
  FileCode2,
  FileText,
  FolderGit2,
  Globe,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

export type ComplianceGeneratorId =
  | 'ads-txt'
  | 'robots-txt'
  | 'privacy-policy'
  | 'cookie-banner';

interface ComplianceGeneratorsProps {
  externalGeneratorTrigger?: {
    generator?: ComplianceGeneratorId;
    nonce: number;
  } | null;
}

const COMPLIANCE_TOOLS: Array<{
  id: ComplianceGeneratorId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'ads-txt',
    label: 'ads.txt Generator',
    shortLabel: 'ads.txt',
    icon: FileCode2,
  },
  {
    id: 'robots-txt',
    label: 'robots.txt Builder',
    shortLabel: 'robots.txt',
    icon: Bot,
  },
  {
    id: 'privacy-policy',
    label: 'Privacy Policy Generator',
    shortLabel: 'Privacy Policy',
    icon: FileText,
  },
  {
    id: 'cookie-banner',
    label: 'Cookie Banner Generator',
    shortLabel: 'Cookie Banner',
    icon: Cookie,
  },
];

type RobotsPresetId = 'all' | 'googlebot' | 'ai-crawlers';

function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8') {
  if (typeof window === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (/^(https?:\/\/|\/)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export const ComplianceGenerators: React.FC<ComplianceGeneratorsProps> = ({
  externalGeneratorTrigger,
}) => {
  const [activeGenerator, setActiveGenerator] = useState<ComplianceGeneratorId>(
    externalGeneratorTrigger?.generator || 'ads-txt'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 1. ads.txt state
  const [publisherId, setPublisherId] = useState('pub-1234567890123456');
  const [sellerDomain, setSellerDomain] = useState('google.com');
  const [relationship, setRelationship] = useState<'DIRECT' | 'RESELLER'>('DIRECT');
  const [certAuthorityId, setCertAuthorityId] = useState('f08c47fec0942fa0');

  // 2. robots.txt state
  const [sitemapUrl, setSitemapUrl] = useState('https://example.com/sitemap.xml');
  const [userAgentPreset, setUserAgentPreset] = useState<RobotsPresetId>('all');
  const [disallowPaths, setDisallowPaths] = useState('/admin/\n/private/');

  // 3. Privacy Policy state
  const [siteName, setSiteName] = useState('Acme SaaS');
  const [domainUrl, setDomainUrl] = useState('https://example.com');
  const [contactEmail, setContactEmail] = useState('privacy@example.com');
  const [includeAdSense, setIncludeAdSense] = useState(true);
  const [includeAnalytics, setIncludeAnalytics] = useState(true);
  const [includeGdprCcpa, setIncludeGdprCcpa] = useState(true);
  const [policyFormat, setPolicyFormat] = useState<'markdown' | 'html'>('markdown');

  // 4. Cookie Banner state
  const [bannerBrand, setBannerBrand] = useState('Acme SaaS');
  const [bannerPolicyUrl, setBannerPolicyUrl] = useState('/privacy-policy');
  const [bannerAccent, setBannerAccent] = useState('#2563EB');
  const [bannerPosition, setBannerPosition] = useState<'bottom-bar' | 'bottom-right'>('bottom-bar');
  const [previewDismissed, setPreviewDismissed] = useState<'accepted' | 'declined' | null>(null);

  useEffect(() => {
    if (externalGeneratorTrigger?.generator) {
      setActiveGenerator(externalGeneratorTrigger.generator);
    }
  }, [externalGeneratorTrigger?.nonce, externalGeneratorTrigger?.generator]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  // --- Computed 1: ads.txt ---
  const adsTxtOutput = useMemo(() => {
    const cleanDomain = (sellerDomain.trim() || 'google.com').replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    const rawPub = publisherId.trim() || 'pub-1234567890123456';
    const normalizedPub = rawPub.startsWith('ca-pub-') ? rawPub.slice(3) : rawPub;
    const cleanCert = certAuthorityId.trim();

    const parts = [cleanDomain, normalizedPub, relationship];
    if (cleanCert) {
      parts.push(cleanCert);
    }
    return parts.join(', ');
  }, [sellerDomain, publisherId, relationship, certAuthorityId]);

  // --- Computed 2: robots.txt ---
  const robotsTxtOutput = useMemo(() => {
    const paths = disallowPaths
      .split(/\r?\n|,/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => (p.startsWith('/') ? p : `/${p}`));

    const lines: string[] = [];

    if (userAgentPreset === 'all') {
      lines.push('User-agent: *');
      if (paths.length === 0) {
        lines.push('Allow: /');
      } else {
        paths.forEach((p) => lines.push(`Disallow: ${p}`));
        lines.push('Allow: /');
      }
    } else if (userAgentPreset === 'googlebot') {
      lines.push('User-agent: Googlebot');
      paths.forEach((p) => lines.push(`Disallow: ${p}`));
      lines.push('Allow: /');
      lines.push('');
      lines.push('User-agent: Mediapartners-Google');
      lines.push('Allow: /');
    } else {
      lines.push('User-agent: GPTBot');
      if (paths.length > 0) {
        paths.forEach((p) => lines.push(`Disallow: ${p}`));
      } else {
        lines.push('Disallow: /');
      }
      lines.push('');
      lines.push('User-agent: CCBot');
      lines.push('Disallow: /');
      lines.push('');
      lines.push('User-agent: *');
      paths.forEach((p) => lines.push(`Disallow: ${p}`));
      lines.push('Allow: /');
    }

    const cleanSitemap = sitemapUrl.trim();
    if (cleanSitemap) {
      lines.push('');
      lines.push(`Sitemap: ${sanitizeUrl(cleanSitemap, 'https://example.com/sitemap.xml')}`);
    }

    return lines.join('\n');
  }, [userAgentPreset, disallowPaths, sitemapUrl]);

  // --- Computed 3: Privacy Policy ---
  const privacyPolicyOutput = useMemo(() => {
    const appName = siteName.trim() || 'Acme SaaS';
    const url = sanitizeUrl(domainUrl, 'https://example.com');
    const email = contactEmail.trim() || 'privacy@example.com';
    const effectiveDate = new Date().toISOString().slice(0, 10);

    if (policyFormat === 'markdown') {
      const sections: string[] = [
        `# Privacy Policy for ${appName}`,
        '',
        `**Effective Date:** ${effectiveDate}`,
        `**Website:** ${url}`,
        `**Contact:** ${email}`,
        '',
        `## 1. Overview & Information We Collect`,
        `${appName} ("we", "our", or "us") respects your privacy and is committed to protecting personal information collected through ${url}. We only collect data necessary to operate, maintain, and improve our services, including information you voluntarily submit (such as contact inquiries or account preferences) and standard technical request logs (browser type, referring URL, and approximate region).`,
      ];

      let secNum = 2;

      if (includeAdSense) {
        sections.push(
          '',
          `## ${secNum}. Google AdSense & Advertising Cookies`,
          `We may partner with Google AdSense and third-party ad networks to display advertisements on ${url}. Third-party vendors, including Google, use cookies to serve ads based on a visitor's prior visits to this website or other websites on the internet.`,
          `- Google's use of advertising cookies enables it and its partners to serve ads based on your visit to ${url} and/or other sites.`,
          `- Users may opt out of personalized advertising by visiting [Google Ads Settings](https://www.google.com/settings/ads) or [aboutads.info](https://www.aboutads.info/choices/).`
        );
        secNum += 1;
      }

      if (includeAnalytics) {
        sections.push(
          '',
          `## ${secNum}. Analytics & Performance Telemetry`,
          `We use privacy-conscious web analytics to measure aggregate traffic patterns, page load performance, and feature engagement across ${appName}. Analytics data is used strictly to diagnose reliability issues and improve user experience.`
        );
        secNum += 1;
      }

      if (includeGdprCcpa) {
        sections.push(
          '',
          `## ${secNum}. Your Privacy Rights (GDPR & CCPA / CPRA)`,
          `Depending on your jurisdiction (including the European Economic Area, United Kingdom, and California), you may have the right to:`,
          `- Request access to, correction of, or deletion of personal data we hold about you.`,
          `- Object to or restrict processing of your personal information, and withdraw consent at any time.`,
          `- Opt out of the sale or sharing of personal information for cross-context behavioral advertising.`,
          '',
          `To exercise any of these rights, contact us at **${email}**.`
        );
        secNum += 1;
      }

      sections.push(
        '',
        `## ${secNum}. Data Retention & Contact Information`,
        `We retain personal data only as long as necessary for the purposes outlined in this policy or as required by applicable law. If you have questions about this Privacy Policy, please email **${email}**.`
      );

      return sections.join('\n');
    }

    // HTML output (escaped inputs)
    const eName = escapeHtmlText(appName);
    const eUrl = escapeHtmlText(url);
    const eEmail = escapeHtmlText(email);
    const htmlBlocks: string[] = [
      `<article class="privacy-policy">`,
      `  <h1>Privacy Policy for ${eName}</h1>`,
      `  <p><strong>Effective Date:</strong> ${effectiveDate}<br /><strong>Website:</strong> <a href="${eUrl}">${eUrl}</a><br /><strong>Contact:</strong> <a href="mailto:${eEmail}">${eEmail}</a></p>`,
      `  <h2>1. Overview &amp; Information We Collect</h2>`,
      `  <p>${eName} (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) respects your privacy and is committed to protecting personal information collected through ${eUrl}. We collect only the information needed to deliver and improve our services, including details you voluntarily submit and standard technical logs.</p>`,
    ];

    let secNum = 2;
    if (includeAdSense) {
      htmlBlocks.push(
        `  <h2>${secNum}. Google AdSense &amp; Advertising Cookies</h2>`,
        `  <p>We may display advertisements via Google AdSense on ${eUrl}. Third-party vendors, including Google, use cookies to serve ads based on a user&rsquo;s prior visits to our website or other websites.</p>`,
        `  <ul>`,
        `    <li>Google&rsquo;s use of advertising cookies enables it and its partners to serve relevant ads based on visits to ${eUrl}.</li>`,
        `    <li>You may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" rel="noopener noreferrer" target="_blank">Google Ads Settings</a> or <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">aboutads.info</a>.</li>`,
        `  </ul>`
      );
      secNum += 1;
    }

    if (includeAnalytics) {
      htmlBlocks.push(
        `  <h2>${secNum}. Analytics &amp; Performance Telemetry</h2>`,
        `  <p>We use aggregate website analytics to understand traffic trends, measure performance, and improve reliability across ${eName}.</p>`
      );
      secNum += 1;
    }

    if (includeGdprCcpa) {
      htmlBlocks.push(
        `  <h2>${secNum}. Your Privacy Rights (GDPR &amp; CCPA / CPRA)</h2>`,
        `  <p>Residents of the EEA, UK, and California have rights to access, correct, delete, or restrict processing of personal data, as well as opt out of targeted advertising.</p>`,
        `  <p>To submit a privacy request, email <a href="mailto:${eEmail}">${eEmail}</a>.</p>`
      );
      secNum += 1;
    }

    htmlBlocks.push(
      `  <h2>${secNum}. Data Retention &amp; Contact</h2>`,
      `  <p>We retain data only for as long as needed to fulfill the purposes described above. Questions can be sent to <a href="mailto:${eEmail}">${eEmail}</a>.</p>`,
      `</article>`
    );

    return htmlBlocks.join('\n');
  }, [siteName, domainUrl, contactEmail, includeAdSense, includeAnalytics, includeGdprCcpa, policyFormat]);

  // --- Computed 4: Cookie Banner Snippet ---
  const normalizedAccent = /^#[0-9a-fA-F]{6}$/.test(bannerAccent.trim())
    ? bannerAccent.trim()
    : '#2563EB';

  const cookieBannerSnippet = useMemo(() => {
    const safeBrand = escapeHtmlText(bannerBrand.trim() || 'Acme SaaS');
    const safePolicyHref = escapeHtmlText(sanitizeUrl(bannerPolicyUrl, '/privacy-policy'));
    const isCard = bannerPosition === 'bottom-right';

    const positionCss = isCard
      ? 'right:16px;bottom:16px;max-width:380px;width:calc(100% - 32px);border-radius:14px;'
      : 'left:0;right:0;bottom:0;width:100%;border-radius:0;border-left:0;border-right:0;border-bottom:0;';

    const innerCss = isCard
      ? 'display:flex;flex-direction:column;gap:12px;'
      : 'max-width:1120px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;';

    return `<!-- Zero-Dependency Cookie Consent Banner (${safeBrand}) -->
<style>
  #pa-cookie-banner{position:fixed;${positionCss}z-index:9999;background:#ffffff;color:#0f172a;border:1px solid #e2e8f0;box-shadow:0 12px 30px rgba(15,23,42,.12);padding:16px 20px;font-family:system-ui,-apple-system,sans-serif;font-size:13px;line-height:1.5;box-sizing:border-box}
  #pa-cookie-banner[hidden]{display:none}
  #pa-cookie-inner{${innerCss}}
  #pa-cookie-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  #pa-cookie-accept{background:${normalizedAccent};color:#ffffff;border:none;border-radius:8px;padding:8px 14px;font-size:12px;font-weight:600;cursor:pointer}
  #pa-cookie-decline{background:#f8fafc;color:#334155;border:1px solid #cbd5e1;border-radius:8px;padding:8px 14px;font-size:12px;font-weight:600;cursor:pointer}
  #pa-cookie-link{color:${normalizedAccent};font-weight:600;text-decoration:underline}
</style>
<div id="pa-cookie-banner" role="dialog" aria-live="polite" aria-label="Cookie consent" hidden>
  <div id="pa-cookie-inner">
    <p style="margin:0;color:#334155">
      <strong style="color:#0f172a">${safeBrand}</strong> uses essential cookies and optional analytics/advertising cookies to improve your experience.
      <a id="pa-cookie-link" href="${safePolicyHref}">Privacy Policy</a>
    </p>
    <div id="pa-cookie-actions">
      <button id="pa-cookie-decline" type="button">Essential Only</button>
      <button id="pa-cookie-accept" type="button">Accept All</button>
    </div>
  </div>
</div>
<script>
(function(){
  var KEY='site_cookie_consent_v1';
  var el=document.getElementById('pa-cookie-banner');
  if(!el)return;
  try{if(!localStorage.getItem(KEY))el.hidden=false;}catch(e){el.hidden=false;}
  function save(v){try{localStorage.setItem(KEY,v);}catch(e){}el.hidden=true;}
  document.getElementById('pa-cookie-accept').addEventListener('click',function(){save('accepted');});
  document.getElementById('pa-cookie-decline').addEventListener('click',function(){save('essential');});
})();
</script>`;
  }, [bannerBrand, bannerPolicyUrl, bannerPosition, normalizedAccent]);

  return (
    <div id="compliance-generators" className="space-y-6">
      {/* Intro Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            B2B &amp; SaaS Compliance Generators
          </span>
          <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl text-balance">
            AdSense, Crawler &amp; Privacy Compliance Suite
          </h3>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
            Generate valid <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs text-slate-800">ads.txt</code> and <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs text-slate-800">robots.txt</code> files, GDPR/CCPA Privacy Policies, and zero-dependency Cookie Consent Banners 100% locally in your browser.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 shrink-0">
          <ShieldCheck className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          <span>100% Client-Side</span>
        </div>
      </div>

      {/* Clean 4-Tool Switcher */}
      <div
        role="tablist"
        aria-label="Compliance and web generator tools"
        className="grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-2 sm:grid-cols-4"
      >
        {COMPLIANCE_TOOLS.map(({ id, label, shortLabel, icon: Icon }) => {
          const isSelected = activeGenerator === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveGenerator(id)}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                isSelected
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">{label}</span>
              <span className="md:hidden">{shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Tool 1: ads.txt Generator */}
      {activeGenerator === 'ads-txt' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h4 className="text-sm font-bold text-slate-900">
              Publisher &amp; Seller Parameters
            </h4>

            <div>
              <label htmlFor="adstxt-pub-id" className="block text-xs font-semibold text-slate-700">
                Publisher Account ID
              </label>
              <input
                id="adstxt-pub-id"
                type="text"
                value={publisherId}
                onChange={(e) => setPublisherId(e.target.value)}
                placeholder="pub-1234567890123456"
                className="input-obsidian mt-1.5 h-11 w-full px-3.5 font-mono text-sm"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Found in AdSense under Account &rarr; Account information. Prefix <code className="font-mono">ca-</code> is automatically stripped for standard <code className="font-mono">ads.txt</code> format.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="adstxt-domain" className="block text-xs font-semibold text-slate-700">
                  Seller Domain
                </label>
                <input
                  id="adstxt-domain"
                  type="text"
                  value={sellerDomain}
                  onChange={(e) => setSellerDomain(e.target.value)}
                  placeholder="google.com"
                  className="input-obsidian mt-1.5 h-11 w-full px-3.5 font-mono text-sm"
                />
              </div>

              <div>
                <label htmlFor="adstxt-rel" className="block text-xs font-semibold text-slate-700">
                  Relationship Type
                </label>
                <select
                  id="adstxt-rel"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value as 'DIRECT' | 'RESELLER')}
                  className="input-obsidian mt-1.5 h-11 w-full px-3.5 text-sm font-medium"
                >
                  <option value="DIRECT">DIRECT (Direct Publisher Account)</option>
                  <option value="RESELLER">RESELLER (Authorized Intermediary)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="adstxt-cert" className="block text-xs font-semibold text-slate-700">
                Certification Authority ID <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                id="adstxt-cert"
                type="text"
                value={certAuthorityId}
                onChange={(e) => setCertAuthorityId(e.target.value)}
                placeholder="f08c47fec0942fa0"
                className="input-obsidian mt-1.5 h-11 w-full px-3.5 font-mono text-sm"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Google&apos;s TAG Certification Authority ID is <code className="font-mono text-slate-700">f08c47fec0942fa0</code>.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Generated ads.txt Output
                </span>
                <span className="font-mono text-[11px] text-slate-500">text/plain · UTF-8</span>
              </div>

              <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-emerald-300">
                {adsTxtOutput}
              </pre>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void handleCopy('ads-txt', adsTxtOutput)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
              >
                {copiedKey === 'ads-txt' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copied ads.txt</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy ads.txt</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => downloadTextFile('ads.txt', `${adsTxtOutput}\n`)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download ads.txt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tool 2: robots.txt Builder */}
      {activeGenerator === 'robots-txt' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h4 className="text-sm font-bold text-slate-900">
              Crawler &amp; Indexing Directives
            </h4>

            <div>
              <label htmlFor="robots-preset" className="block text-xs font-semibold text-slate-700">
                User-Agent Preset
              </label>
              <select
                id="robots-preset"
                value={userAgentPreset}
                onChange={(e) => setUserAgentPreset(e.target.value as RobotsPresetId)}
                className="input-obsidian mt-1.5 h-11 w-full px-3.5 text-sm font-medium"
              >
                <option value="all">All Crawlers (*)</option>
                <option value="googlebot">Googlebot &amp; Mediapartners-Google</option>
                <option value="ai-crawlers">GPTBot / AI Crawlers Block + Allow Search</option>
              </select>
            </div>

            <div>
              <label htmlFor="robots-sitemap" className="block text-xs font-semibold text-slate-700">
                Sitemap URL
              </label>
              <input
                id="robots-sitemap"
                type="url"
                value={sitemapUrl}
                onChange={(e) => setSitemapUrl(e.target.value)}
                placeholder="https://example.com/sitemap.xml"
                className="input-obsidian mt-1.5 h-11 w-full px-3.5 font-mono text-sm"
              />
            </div>

            <div>
              <label htmlFor="robots-disallow" className="block text-xs font-semibold text-slate-700">
                Disallow Paths <span className="font-normal text-slate-400">(One path per line)</span>
              </label>
              <textarea
                id="robots-disallow"
                rows={4}
                value={disallowPaths}
                onChange={(e) => setDisallowPaths(e.target.value)}
                placeholder={'/admin/\n/private/'}
                className="input-obsidian mt-1.5 w-full p-3.5 font-mono text-xs leading-relaxed"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Generated robots.txt Output
                </span>
                <span className="font-mono text-[11px] text-slate-500">Root Crawler Policy</span>
              </div>

              <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-sky-300">
                {robotsTxtOutput}
              </pre>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void handleCopy('robots-txt', robotsTxtOutput)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
              >
                {copiedKey === 'robots-txt' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copied robots.txt</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy robots.txt</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => downloadTextFile('robots.txt', `${robotsTxtOutput}\n`)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download robots.txt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tool 3: SaaS & Web Privacy Policy Generator */}
      {activeGenerator === 'privacy-policy' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
            <h4 className="text-sm font-bold text-slate-900">
              Organization &amp; Disclosure Settings
            </h4>

            <div>
              <label htmlFor="pp-site-name" className="block text-xs font-semibold text-slate-700">
                Website / App Name
              </label>
              <input
                id="pp-site-name"
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="Acme SaaS"
                className="input-obsidian mt-1.5 h-11 w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="pp-domain" className="block text-xs font-semibold text-slate-700">
                Domain URL
              </label>
              <input
                id="pp-domain"
                type="url"
                value={domainUrl}
                onChange={(e) => setDomainUrl(e.target.value)}
                placeholder="https://example.com"
                className="input-obsidian mt-1.5 h-11 w-full px-3.5 font-mono text-sm"
              />
            </div>

            <div>
              <label htmlFor="pp-email" className="block text-xs font-semibold text-slate-700">
                Privacy Contact Email
              </label>
              <input
                id="pp-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="privacy@example.com"
                className="input-obsidian mt-1.5 h-11 w-full px-3.5 text-sm"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              <span className="block text-xs font-semibold text-slate-700">
                Compliance Clauses
              </span>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-100">
                <input
                  type="checkbox"
                  checked={includeAdSense}
                  onChange={(e) => setIncludeAdSense(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#2563EB]"
                />
                <span>Google AdSense / Advertising Cookies</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-100">
                <input
                  type="checkbox"
                  checked={includeAnalytics}
                  onChange={(e) => setIncludeAnalytics(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#2563EB]"
                />
                <span>Analytics &amp; Performance Telemetry</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-100">
                <input
                  type="checkbox"
                  checked={includeGdprCcpa}
                  onChange={(e) => setIncludeGdprCcpa(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#2563EB]"
                />
                <span>GDPR / CCPA Rights &amp; Opt-Out</span>
              </label>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Generated Privacy Policy
                </span>

                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setPolicyFormat('markdown')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      policyFormat === 'markdown'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Markdown
                  </button>
                  <button
                    type="button"
                    onClick={() => setPolicyFormat('html')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      policyFormat === 'html'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    HTML
                  </button>
                </div>
              </div>

              <pre className="max-h-[360px] overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 whitespace-pre-wrap">
                {privacyPolicyOutput}
              </pre>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => void handleCopy('privacy-policy', privacyPolicyOutput)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
              >
                {copiedKey === 'privacy-policy' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copied {policyFormat === 'markdown' ? 'Markdown' : 'HTML'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy {policyFormat === 'markdown' ? 'Markdown' : 'HTML'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    policyFormat === 'markdown' ? 'privacy-policy.md' : 'privacy-policy.html',
                    `${privacyPolicyOutput}\n`,
                    policyFormat === 'markdown'
                      ? 'text/markdown;charset=utf-8'
                      : 'text/html;charset=utf-8'
                  )
                }
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download {policyFormat === 'markdown' ? '.md' : '.html'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tool 4: Cookie Consent Banner Generator */}
      {activeGenerator === 'cookie-banner' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
              <h4 className="text-sm font-bold text-slate-900">
                Banner Configuration
              </h4>

              <div>
                <label htmlFor="cb-brand" className="block text-xs font-semibold text-slate-700">
                  Brand Name
                </label>
                <input
                  id="cb-brand"
                  type="text"
                  value={bannerBrand}
                  onChange={(e) => setBannerBrand(e.target.value)}
                  placeholder="Acme SaaS"
                  className="input-obsidian mt-1.5 h-11 w-full px-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="cb-policy-url" className="block text-xs font-semibold text-slate-700">
                  Privacy Policy URL
                </label>
                <input
                  id="cb-policy-url"
                  type="text"
                  value={bannerPolicyUrl}
                  onChange={(e) => setBannerPolicyUrl(e.target.value)}
                  placeholder="/privacy-policy"
                  className="input-obsidian mt-1.5 h-11 w-full px-3.5 font-mono text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cb-accent" className="block text-xs font-semibold text-slate-700">
                    Accent Color
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      aria-label="Pick banner accent color"
                      type="color"
                      value={normalizedAccent}
                      onChange={(e) => setBannerAccent(e.target.value.toUpperCase())}
                      className="h-11 w-11 shrink-0 cursor-pointer rounded-xl border border-slate-300 bg-white p-1"
                    />
                    <input
                      id="cb-accent"
                      type="text"
                      value={bannerAccent}
                      onChange={(e) => setBannerAccent(e.target.value)}
                      placeholder="#2563EB"
                      className="input-obsidian h-11 w-full px-3 font-mono text-xs uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cb-position" className="block text-xs font-semibold text-slate-700">
                    Banner Position
                  </label>
                  <select
                    id="cb-position"
                    value={bannerPosition}
                    onChange={(e) =>
                      setBannerPosition(e.target.value as 'bottom-bar' | 'bottom-right')
                    }
                    className="input-obsidian mt-1.5 h-11 w-full px-3 text-sm font-medium"
                  >
                    <option value="bottom-bar">Bottom Bar</option>
                    <option value="bottom-right">Bottom Right Card</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Zero-Dependency HTML / CSS / JS Snippet
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    localStorage · &lt; 2 KB
                  </span>
                </div>

                <pre className="max-h-[260px] overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-[11px] leading-relaxed text-slate-100">
                  {cookieBannerSnippet}
                </pre>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleCopy('cookie-banner', cookieBannerSnippet)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
                >
                  {copiedKey === 'cookie-banner' ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Copied Snippet</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy Snippet</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Live Visual Preview */}
          <div className="rounded-2xl border border-slate-200 bg-slate-100/80 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <Globe className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span>Live Browser Preview ({bannerPosition === 'bottom-bar' ? 'Bottom Bar' : 'Bottom Right Card'})</span>
              </div>
              {previewDismissed && (
                <button
                  type="button"
                  onClick={() => setPreviewDismissed(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset Preview</span>
                </button>
              )}
            </div>

            <div className="relative min-h-[190px] overflow-hidden rounded-xl border border-slate-200 bg-white p-4">
              {/* Minimal mock page skeleton */}
              <div className="space-y-2.5 opacity-60">
                <div className="h-3 w-32 rounded bg-slate-200" />
                <div className="h-2.5 w-3/4 rounded bg-slate-100" />
                <div className="h-2.5 w-2/3 rounded bg-slate-100" />
              </div>

              {previewDismissed ? (
                <div className="mt-8 flex items-center justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>
                      Consent saved as &ldquo;{previewDismissed}&rdquo; in localStorage
                    </span>
                  </span>
                </div>
              ) : (
                <div
                  className={
                    bannerPosition === 'bottom-right'
                      ? 'mt-4 sm:mt-0 sm:absolute sm:right-4 sm:bottom-4 sm:w-[360px] rounded-xl border border-slate-200 bg-white p-4 shadow-lg'
                      : 'mt-6 sm:mt-0 sm:absolute sm:inset-x-0 sm:bottom-0 border-t border-slate-200 bg-white p-4 shadow-md'
                  }
                >
                  <div
                    className={
                      bannerPosition === 'bottom-right'
                        ? 'flex flex-col gap-3'
                        : 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'
                    }
                  >
                    <p className="text-xs leading-relaxed text-slate-600">
                      <strong className="font-semibold text-slate-900">
                        {bannerBrand.trim() || 'Acme SaaS'}
                      </strong>{' '}
                      uses essential cookies and optional analytics/advertising cookies to improve your experience.{' '}
                      <a
                        href={sanitizeUrl(bannerPolicyUrl, '/privacy-policy')}
                        onClick={(e) => e.preventDefault()}
                        style={{ color: normalizedAccent }}
                        className="font-semibold underline"
                      >
                        Privacy Policy
                      </a>
                    </p>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewDismissed('declined')}
                        className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                      >
                        Essential Only
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDismissed('accepted')}
                        style={{ backgroundColor: normalizedAccent }}
                        className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition-opacity hover:opacity-90 whitespace-nowrap"
                      >
                        Accept All
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Evergreen SEO & Implementation Mini-Guide */}
      <section
        aria-labelledby="quick-deployment-checklist-heading"
        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
          <div className="flex items-center gap-2">
            <FolderGit2 className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <h4
              id="quick-deployment-checklist-heading"
              className="font-display text-base font-bold text-slate-900"
            >
              Quick Deployment Checklist
            </h4>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Vite · Cloudflare Pages · Netlify
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
            <p className="text-xs font-bold text-slate-900">
              1. Place files in <code className="font-mono text-[#2563EB]">public/</code>
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              Save <code className="font-mono text-slate-800">public/ads.txt</code> and <code className="font-mono text-slate-800">public/robots.txt</code> at your repo root. Vite, Cloudflare Pages, and Netlify copy everything inside <code className="font-mono text-slate-800">public/</code> directly to <code className="font-mono text-slate-800">dist/</code> at the root domain (<code className="font-mono text-slate-800">/ads.txt</code> and <code className="font-mono text-slate-800">/robots.txt</code>).
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
            <p className="text-xs font-bold text-slate-900">
              2. Avoid SPA fallback rewrites
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              Ensure Cloudflare Pages or <code className="font-mono text-slate-800">_redirects</code> serves static root files before rewriting routes to <code className="font-mono text-slate-800">index.html</code>. Both <code className="font-mono text-slate-800">/ads.txt</code> and <code className="font-mono text-slate-800">/robots.txt</code> must return HTTP 200 <code className="font-mono text-slate-800">text/plain</code>, never HTML.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
            <p className="text-xs font-bold text-slate-900">
              3. Link Privacy &amp; Consent globally
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              Publish your Privacy Policy in a crawlable footer link on every page and paste the cookie banner snippet before <code className="font-mono text-slate-800">&lt;/body&gt;</code> so AdSense and GDPR/CCPA reviewers can verify disclosures immediately.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
