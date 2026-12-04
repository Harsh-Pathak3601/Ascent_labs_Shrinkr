import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Link2,
  QrCode,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  AuthChainIllustration,
  HandDrawnArrow,
  HeroChainIllustration,
  PaperPlaneDoodle,
  SmallPlantDoodle,
  WarmWaveBackdrop,
} from '../../components/illustrations/Illustrations';
import { Button } from '../../components/ui/Button';
import SpecularButton from '../../components/ui/SpecularButton';
import { Card } from '../../components/ui/Card';
import { useToast } from '../../context/ToastContext';
import { linksApi } from '../../services/apiClient';
import { isValidUrl } from '../../utils/formatters';
import type { ShortLink } from '../../types';

const FEATURES = [
  {
    num: '01',
    title: 'Lightning-fast redirects',
    description:
      'Every short link resolves with minimal latency so visitors reach your destination without waiting.',
    icon: Zap,
  },
  {
    num: '02',
    title: 'Detailed link analytics',
    description:
      'Track total clicks, unique visitors, geographic regions, devices, browsers, and top referrers.',
    icon: BarChart3,
  },
  {
    num: '03',
    title: 'Custom short URLs',
    description:
      'Craft memorable, readable aliases that reflect your brand and build trust before anyone clicks.',
    icon: Link2,
  },
  {
    num: '04',
    title: 'QR code generation',
    description:
      'Generate crisp, downloadable QR codes for every link—ready for print, packaging, or slides.',
    icon: QrCode,
  },
  {
    num: '05',
    title: 'Link expiration',
    description:
      'Set automatic expiration dates for time-sensitive campaigns, event RSVPs, and limited releases.',
    icon: Clock,
  },
  {
    num: '06',
    title: 'Secure link management',
    description:
      'Organize, edit, and retire links from one calm workspace with clear status visibility.',
    icon: ShieldCheck,
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Paste your long URL',
    description: 'Drop any long, unwieldy web address into Shrinkr’s clean link bar.',
  },
  {
    step: '02',
    title: 'Generate your short link',
    description: 'Get a crisp short link instantly, or customize the alias and expiration.',
  },
  {
    step: '03',
    title: 'Share and track your link',
    description: 'Distribute across channels or QR codes and watch real-time engagement grow.',
  },
];

const BENEFITS = [
  {
    title: 'Readable links people actually click',
    detail: 'Replace messy tracking strings with clean, trustworthy short links.',
  },
  {
    title: 'Clarity without dashboard clutter',
    detail: 'See what matters—clicks, referrers, and link health—in a warm, focused interface.',
  },
  {
    title: 'Built for creators and teams',
    detail: 'From solo newsletters to product launches, keep every shared URL organized.',
  },
];

const FAQS = [
  {
    q: 'How does Shrinkr shorten a URL?',
    a: 'Paste any valid web address into the URL bar and click Shorten. Shrinkr generates a compact link that redirects visitors straight to your original URL.',
  },
  {
    q: 'Can I customize my short link alias?',
    a: 'Yes. Inside your workspace, you can choose a custom slug—such as your-domain/spring-launch—so your links are easy to recognize and remember.',
  },
  {
    q: 'What analytics are included for each link?',
    a: 'Shrinkr tracks total clicks, unique visitors, click trends over time, country breakdown, device types, browsers, and referral sources.',
  },
  {
    q: 'Can I set a link to expire automatically?',
    a: 'Yes. You can assign an expiration date when creating or editing a link. Once expired, the link status updates automatically in your workspace.',
  },
  {
    q: 'Does every short link include a QR code?',
    a: 'Yes. Every link you create in Shrinkr can be previewed and downloaded as a PNG QR code for both digital and physical spaces.',
  },
];

export const HomePage: React.FC = () => {
  const { showToast } = useToast();
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState('');
  const [isShortening, setIsShortening] = useState(false);
  const [resultLink, setResultLink] = useState<ShortLink | null>(null);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError('');
    if (!urlInput.trim()) {
      setUrlError('Please paste a URL to shorten.');
      return;
    }
    if (!isValidUrl(urlInput)) {
      setUrlError('Please enter a valid URL (for example, https://example.com/article).');
      return;
    }

    setIsShortening(true);
    try {
      const { link } = await linksApi.shortenPublic(urlInput);
      setResultLink(link);
      setCopied(false);
      showToast('Short link ready!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to shorten URL right now.';
      setUrlError(msg);
      showToast(msg, 'error');
    } finally {
      setIsShortening(false);
    }
  };

  const handleCopyResult = async () => {
    if (!resultLink) return;
    try {
      await navigator.clipboard.writeText(resultLink.shortUrl);
      setCopied(true);
      showToast('Copied short link to clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy failed — please copy manually', 'error');
    }
  };

  return (
    <div id="top" className="overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative bg-warm-dots pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-32 overflow-hidden">
        <WarmWaveBackdrop className="absolute bottom-0 left-0 w-full h-32 sm:h-48 lg:h-56 z-0" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-6"
            >
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.02em] text-[#563729] leading-[1.06]">
                Shorten Links.{' '}
                <span className="text-[#D76B36] relative inline-block">
                  Grow Further.
                  <svg
                    viewBox="0 0 220 14"
                    fill="none"
                    className="absolute -bottom-2 left-0 w-full h-3"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 10C68 3 148 3 217 9"
                      stroke="#D76B36"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#6E4E3F] max-w-xl leading-relaxed">
                Shrinkr helps you shorten, track and manage your links with ease.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <a href="#shorten" className="w-full sm:w-auto">
                  <SpecularButton
                    size="lg"
                    radius={999}
                    tint="#D76B36"
                    tintOpacity={0.95}
                    textColor="#FFF8E8"
                    lineColor="#FFF8E8"
                    baseColor="#A8491C"
                    intensity={1}
                    idleIntensity={0.4}
                    className="w-full sm:w-auto"
                  >
                    <span>Shorten a Link</span>
                    <ArrowRight className="w-4 h-4" />
                  </SpecularButton>
                </a>
                <Link to="/signup" className="w-full sm:w-auto">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                    Get Started
                  </Button>
                </Link>
              </div>

              <div className="pt-3 flex items-center gap-4">
                <PaperPlaneDoodle className="w-24 h-12 hidden sm:block" />
                <p className="text-xs sm:text-sm text-[#7D5B4B]">
                  Create custom links, generate QR codes, and track clicks in seconds.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-5 flex justify-center"
            >
              <HeroChainIllustration className="w-full max-w-[290px] sm:max-w-md drop-shadow-sm" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* DEDICATED LINK SHORTENER STUDIO SECTION */}
      <section
        id="shorten"
        className="relative py-16 sm:py-24 bg-[#F0DFC2]/45 border-y border-[#563729]/10 overflow-hidden"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="rounded-[28px] sm:rounded-[34px] bg-[#FFFDF7] border border-[#563729]/15 shadow-warm-lg p-6 sm:p-10 lg:p-12 relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left: Form & Copy */}
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#F0DFC2]/85 border border-[#563729]/12 text-[11px] font-bold uppercase tracking-widest text-[#D76B36]">
                  Instant Shortener
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#563729] leading-[1.12]">
                  Paste once. Share everywhere.
                </h2>
                <p className="text-sm sm:text-base text-[#7D5B4B] max-w-xl leading-relaxed">
                  Turn long, unwieldy URLs into crisp short links ready for campaigns, QR codes,
                  and real-time click tracking.
                </p>

                <form
                  onSubmit={handleShorten}
                  className="p-2 rounded-2xl sm:rounded-full bg-[#FFFBF2] border-2 border-[#563729]/15 focus-within:border-[#D76B36] shadow-warm-sm flex flex-col sm:flex-row gap-2.5 transition-colors"
                >
                  <div className="flex-1 flex items-center px-3">
                    <Link2 className="w-5 h-5 text-[#D76B36] mr-2.5 shrink-0" />
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => {
                        setUrlInput(e.target.value);
                        if (urlError) setUrlError('');
                      }}
                      placeholder="Paste your long URL here (e.g. https://example.com/launch)"
                      aria-label="Long URL to shorten"
                      className="w-full py-2.5 bg-transparent text-sm sm:text-base text-[#563729] placeholder:text-[#9E7D6D] focus:outline-none"
                    />
                  </div>
                  <SpecularButton
                    type="submit"
                    size="md"
                    radius={999}
                    disabled={isShortening}
                    tint="#D76B36"
                    tintOpacity={0.95}
                    textColor="#FFF8E8"
                    lineColor="#FFF8E8"
                    baseColor="#A8491C"
                    intensity={1}
                    idleIntensity={0.4}
                    className="sm:w-auto w-full shrink-0"
                  >
                    <span>{isShortening ? 'Shortening...' : 'Shorten'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </SpecularButton>
                </form>

                {urlError && (
                  <p className="text-sm font-medium text-[#B8412C]">{urlError}</p>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#7D5B4B] pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#D76B36]" />
                    Safe HTTPS validation
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#D76B36]" />
                    Instant 302 redirect
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#D76B36]" />
                    QR &amp; analytics ready
                  </span>
                </div>
              </div>

              {/* Right: Live Result or Interactive Preview Card */}
              <div className="lg:col-span-5">
                {resultLink ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl bg-[#F0DFC2]/70 border border-[#563729]/18 p-5 sm:p-6 space-y-4 shadow-warm-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#D76B36]">
                        Link Ready
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E5F0E3] text-[#2F5D34]">
                        Active
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#FFFDF7] border border-[#563729]/12 space-y-1">
                      <p className="font-mono text-base font-bold text-[#D76B36] truncate">
                        {resultLink.shortUrl}
                      </p>
                      <p className="text-xs text-[#7D5B4B] truncate">{resultLink.originalUrl}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleCopyResult}
                        className="flex-1"
                        leftIcon={copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      >
                        {copied ? 'Copied' : 'Copy Link'}
                      </Button>
                      <Link to="/signup" className="flex-1">
                        <Button size="sm" className="w-full">
                          Track Clicks
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <div className="rounded-2xl bg-[#F0DFC2]/55 border border-[#563729]/14 p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#7D5B4B]">
                        Output Preview
                      </span>
                      <PaperPlaneDoodle className="w-16 h-8" />
                    </div>
                    <div className="space-y-2.5">
                      <div className="p-3 rounded-xl bg-[#FFFBF2] border border-[#563729]/10 text-xs text-[#9E7D6D] truncate">
                        https://studio.example.com/campaigns/spring-lookbook
                      </div>
                      <div className="flex items-center justify-center">
                        <span className="w-6 h-6 rounded-full bg-[#D76B36]/15 text-[#D76B36] flex items-center justify-center text-xs font-bold">
                          ↓
                        </span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#FFFDF7] border border-[#D76B36]/35 flex items-center justify-between gap-2 shadow-warm-sm">
                        <span className="font-mono text-sm font-bold text-[#D76B36] truncate">
                          shrk.r/spring-launch
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#F0DFC2] text-[10px] font-bold text-[#563729] shrink-0">
                          QR + Analytics
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HERO FEATURE STRIP */}
      <section className="py-6 border-b border-[#563729]/10 bg-[#FFFDF7]/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: 'Lightning Fast Redirections', icon: Zap },
            { label: 'Detailed Analytics', icon: BarChart3 },
            { label: 'Advanced Security', icon: ShieldCheck },
            { label: 'Custom Links', icon: Link2 },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-2xl bg-[#F0DFC2]/38 border border-[#563729]/10 px-4 py-3"
              >
                <span className="w-9 h-9 rounded-xl bg-[#FFF8E8] border border-[#563729]/12 text-[#D76B36] flex items-center justify-center shrink-0 shadow-warm-sm">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-sm font-semibold text-[#563729] leading-tight">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS SECTION (ABOVE FEATURES) */}
      <section id="how-it-works" className="py-20 lg:py-24 bg-[#F0DFC2]/55 border-b border-[#563729]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full bg-[#FFF8E8] border border-[#563729]/12 text-[11px] font-bold uppercase tracking-widest text-[#D76B36]">
              How It Works
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#563729] mt-3">
              From long URL to clear insight in three steps
            </h2>
            <p className="text-sm sm:text-base text-[#7D5B4B] mt-2">
              No setup friction—paste, customize, and measure every click.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch relative">
            {STEPS.map((item, idx) => (
              <div key={item.step} className="relative flex flex-col">
                <Card
                  hoverable
                  tone="buttercream"
                  className="h-full flex flex-col overflow-hidden"
                >
                  <div className="bg-[#F0DFC2]/70 border-b border-[#563729]/10 px-6 py-4 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#7D5B4B]">
                      Step {item.step}
                    </span>
                    <span className="w-9 h-9 rounded-xl bg-[#FFF8E8] border border-[#563729]/15 flex items-center justify-center font-display text-base font-bold text-[#D76B36] shadow-warm-sm">
                      {item.step}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#563729]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#7D5B4B] mt-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {idx === 0 && (
                      <div className="rounded-xl bg-[#FFFBF2] border border-[#563729]/12 px-3 py-2.5 flex items-center gap-2 text-xs text-[#9E7D6D]">
                        <Link2 className="w-3.5 h-3.5 text-[#D76B36] shrink-0" />
                        <span className="truncate font-mono">https://example.com/long-url</span>
                      </div>
                    )}
                    {idx === 1 && (
                      <div className="rounded-xl bg-[#FFFBF2] border border-[#D76B36]/30 px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-[#D76B36] truncate">shrk.r/launch</span>
                        <QrCode className="w-4 h-4 text-[#563729] shrink-0" />
                      </div>
                    )}
                    {idx === 2 && (
                      <div className="rounded-xl bg-[#FFFBF2] border border-[#563729]/12 px-3 py-2 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#563729]">Live clicks</span>
                        <svg viewBox="0 0 90 24" fill="none" className="w-20 h-5" aria-hidden="true">
                          <path
                            d="M2 20L24 14L44 16L66 7L88 3"
                            stroke="#D76B36"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </Card>
                {idx < STEPS.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -translate-y-1/2 -right-8 z-10">
                    <HandDrawnArrow className="w-16 h-8" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION — COMPACT UNIFIED BENTO GRID */}
      <section id="features" className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D76B36]">
              Features
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#563729] mt-2">
              Everything your links need to perform
            </h2>
          </div>

          <div className="rounded-3xl border border-[#563729]/14 bg-[#563729]/12 overflow-hidden shadow-warm-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="bg-[#FFFDF7] hover:bg-[#FFF6E6] transition-colors duration-200 p-6 sm:p-7 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#F0DFC2]/80 border border-[#563729]/12 text-[#D76B36] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <h3 className="font-display text-lg font-semibold text-[#563729]">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="text-sm text-[#7D5B4B] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRODUCT BENEFITS */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D76B36]">
                Why Shrinkr
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#563729]">
                Built for links that carry your work forward
              </h2>
              <p className="text-[#7D5B4B] leading-relaxed">
                Every shared link is a small handshake with your audience. Shrinkr keeps them fast,
                organized, and measurable.
              </p>
              <SmallPlantDoodle className="w-14 h-16 pt-2" />
            </div>

            <div className="lg:col-span-7 space-y-4">
              {BENEFITS.map((benefit) => (
                <Card key={benefit.title} hoverable tone="buttercream" className="p-5 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#F0DFC2] text-[#D76B36] flex items-center justify-center shrink-0 mt-0.5 border border-[#563729]/12">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#563729]">
                      {benefit.title}
                    </h3>
                    <p className="text-sm text-[#7D5B4B] mt-1">{benefit.detail}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section id="faq" className="py-20 bg-[#F0DFC2]/45 border-y border-[#563729]/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D76B36]">FAQ</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#563729] mt-2">
              Frequently asked questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-[#FFFDF7] border border-[#563729]/15 shadow-warm-sm overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#FFF8E8]/70 transition-colors"
                  >
                    <span className="font-semibold text-[#563729]">{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#D76B36] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#7D5B4B] leading-relaxed border-t border-[#563729]/8 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT SHRINKR */}
      <section id="about" className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card tone="wheat" className="p-8 sm:p-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-[#D76B36]">
                  About Shrinkr
                </span>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#563729]">
                  A warmer way to manage your links
                </h2>
                <p className="text-[#7D5B4B] leading-relaxed">
                  Most link tools feel noisy or overly complex. Shrinkr was crafted around a simple
                  idea: shortening a URL, generating a QR code, and understanding where your clicks
                  come from should feel effortless and calm.
                </p>
              </div>
              <div className="md:col-span-5 flex justify-center">
                <AuthChainIllustration className="w-full max-w-xs" />
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="pb-24 pt-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="rounded-3xl bg-[#563729] text-[#FFF8E8] px-6 py-14 sm:px-12 shadow-warm-lg relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#D76B36]/20 pointer-events-none" />
            <div className="absolute -bottom-20 -left-12 w-56 h-56 rounded-full bg-[#F0DFC2]/10 pointer-events-none" />
            <div className="relative z-10">
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                Ready to shorten your first link?
              </h2>
              <p className="text-[#F0DFC2] mt-3 max-w-xl mx-auto">
                Step into your Shrinkr workspace to create custom short URLs, QR codes, and track
                every click.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link to="/signup">
                  <SpecularButton
                    size="lg"
                    radius={999}
                    tint="#D76B36"
                    tintOpacity={0.92}
                    textColor="#FFF8E8"
                    lineColor="#FFF8E8"
                    baseColor="#F0DFC2"
                    intensity={1}
                    idleIntensity={0.45}
                    autoAnimate
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </SpecularButton>
                </Link>
                <Link to="/login">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="bg-[#FFF8E8] text-[#563729] hover:bg-[#F0DFC2]"
                  >
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
