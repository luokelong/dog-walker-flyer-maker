import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { DogWalkerFlyerCanvas, THEME_OPTIONS } from './components/DogWalkerFlyerCanvas';
import type {
  HostContext,
  HostTier,
  PaperSize,
  TearOffTabCount,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

interface DogWalkerFormState extends Record<string, unknown> {
  headlineTop: string;
  headlineBottom: string;
  descriptionLine1: string;
  descriptionLine2: string;
  serviceHighlight: string;
  bannerPhone: string;
  tabCount: TearOffTabCount;
  tabName: string;
  tabContact: string;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const TOOL_SLUG = 'dog-walker-flyer-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

const TAB_COUNT_OPTIONS: TearOffTabCount[] = [7, 9, 11];

const DEFAULT_FORM_STATE: DogWalkerFormState = {
  headlineTop: 'DOG',
  headlineBottom: 'WALKERS',
  descriptionLine1: 'Hire our services today! Call to find',
  descriptionLine2: 'a reliable, caring dog walker near you.',
  serviceHighlight: '$20 / 30 min · Insured · Mon–Sun · Local Neighborhood',
  bannerPhone: '(555) 234-5678',
  tabCount: 9,
  tabName: 'Alex Morgan',
  tabContact: '(555) 234-5678',
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_TAB_COUNTS = new Set<TearOffTabCount>(TAB_COUNT_OPTIONS);

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: DogWalkerFormState
): DogWalkerFormState {
  const headlineTop =
    typeof raw.headlineTop === 'string'
      ? raw.headlineTop.slice(0, 16)
      : defaults.headlineTop;
  const headlineBottom =
    typeof raw.headlineBottom === 'string'
      ? raw.headlineBottom.slice(0, 20)
      : defaults.headlineBottom;
  const descriptionLine1 =
    typeof raw.descriptionLine1 === 'string'
      ? raw.descriptionLine1.slice(0, 56)
      : defaults.descriptionLine1;
  const descriptionLine2 =
    typeof raw.descriptionLine2 === 'string'
      ? raw.descriptionLine2.slice(0, 56)
      : defaults.descriptionLine2;
  const serviceHighlight =
    typeof raw.serviceHighlight === 'string'
      ? raw.serviceHighlight.slice(0, 68)
      : defaults.serviceHighlight;
  const bannerPhone =
    typeof raw.bannerPhone === 'string'
      ? raw.bannerPhone.slice(0, 24)
      : defaults.bannerPhone;
  const tabCount: TearOffTabCount =
    typeof raw.tabCount === 'number' &&
    VALID_TAB_COUNTS.has(raw.tabCount as TearOffTabCount)
      ? (raw.tabCount as TearOffTabCount)
      : defaults.tabCount;
  const tabName =
    typeof raw.tabName === 'string' ? raw.tabName.slice(0, 28) : defaults.tabName;
  const tabContact =
    typeof raw.tabContact === 'string'
      ? raw.tabContact.slice(0, 26)
      : defaults.tabContact;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    headlineTop,
    headlineBottom,
    descriptionLine1,
    descriptionLine2,
    serviceHighlight,
    bannerPhone,
    tabCount,
    tabName,
    tabContact,
    paperSize,
    themeId,
  };
}

function toSafeFilename(headlineTop: string, headlineBottom: string): string {
  const combined = `${headlineTop.trim()} ${headlineBottom.trim()}`.trim();
  const slug = combined
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    headlineTop,
    headlineBottom,
    descriptionLine1,
    descriptionLine2,
    serviceHighlight,
    bannerPhone,
    tabCount,
    tabName,
    tabContact,
    paperSize,
    themeId,
  } = formState;
  const pageCount = SHEET_PAGE_COUNT;

  const updateFormField = useCallback(
    <K extends keyof DogWalkerFormState>(field: K, value: DogWalkerFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Flyer reset',
      detail: 'Restored default flyer text, 9 tear-off tabs, US Letter size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const handleSyncBannerPhone = useCallback(() => {
    updateFormField('tabContact', bannerPhone.slice(0, 26));
  }, [bannerPhone, updateFormField]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(headlineTop, headlineBottom);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector flyer for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const inputClassName =
    'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Flyer Copy & Contact */}
      <section aria-labelledby="section-flyer-copy" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-flyer-copy" className="text-xs font-semibold text-slate-900">
            1. Flyer Copy &amp; Contact
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Stacked Headline Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="headline-top" className="text-xs font-medium text-slate-700">
                Headline Line 1
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {headlineTop.length}/16
              </span>
            </div>
            <input
              id="headline-top"
              type="text"
              value={headlineTop}
              maxLength={16}
              onChange={(e) => updateFormField('headlineTop', e.target.value)}
              placeholder="DOG"
              className={inputClassName}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="headline-bottom" className="text-xs font-medium text-slate-700">
                Headline Line 2
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {headlineBottom.length}/20
              </span>
            </div>
            <input
              id="headline-bottom"
              type="text"
              value={headlineBottom}
              maxLength={20}
              onChange={(e) => updateFormField('headlineBottom', e.target.value)}
              placeholder="WALKERS"
              className={inputClassName}
            />
          </div>
        </div>

        {/* Service Pitch Lines */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="desc-line-1" className="text-xs font-medium text-slate-700">
              Description Line 1
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {descriptionLine1.length}/56
            </span>
          </div>
          <input
            id="desc-line-1"
            type="text"
            value={descriptionLine1}
            maxLength={56}
            onChange={(e) => updateFormField('descriptionLine1', e.target.value)}
            placeholder="Hire our services today! Call to find"
            className={inputClassName}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="desc-line-2" className="text-xs font-medium text-slate-700">
              Description Line 2
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {descriptionLine2.length}/56
            </span>
          </div>
          <input
            id="desc-line-2"
            type="text"
            value={descriptionLine2}
            maxLength={56}
            onChange={(e) => updateFormField('descriptionLine2', e.target.value)}
            placeholder="a reliable, caring dog walker near you."
            className={inputClassName}
          />
        </div>

        {/* Optional Service Highlight Line */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="service-highlight" className="text-xs font-medium text-slate-700">
              Rates &amp; Area Line{' '}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {serviceHighlight.length}/68
            </span>
          </div>
          <input
            id="service-highlight"
            type="text"
            value={serviceHighlight}
            maxLength={68}
            onChange={(e) => updateFormField('serviceHighlight', e.target.value)}
            placeholder="Leave blank for minimal layout"
            className={inputClassName}
          />
        </div>

        {/* Main Bone Banner Phone Number */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="banner-phone" className="text-xs font-medium text-slate-700">
              Bone Banner Phone
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {bannerPhone.length}/24
            </span>
          </div>
          <input
            id="banner-phone"
            type="text"
            value={bannerPhone}
            maxLength={24}
            onChange={(e) => updateFormField('bannerPhone', e.target.value)}
            placeholder="(555) 234-5678"
            className={inputClassName}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Tear-Off Tabs */}
      <section aria-labelledby="section-tear-off" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-tear-off" className="text-xs font-semibold text-slate-900">
            2. Tear-Off Tabs
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            {tabCount} vertical strips
          </span>
        </div>

        {/* Tab Count Segmented Selector */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-700">Number of Tabs</span>
          <div
            role="group"
            aria-label="Number of tear-off tabs"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {TAB_COUNT_OPTIONS.map((count) => {
              const isSelected = tabCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFormField('tabCount', count)}
                  className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {count} Tabs
                </button>
              );
            })}
          </div>
        </div>

        {/* Independent Tab Name */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="tab-name" className="text-xs font-medium text-slate-700">
              Tab Name
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {tabName.length}/28
            </span>
          </div>
          <input
            id="tab-name"
            type="text"
            value={tabName}
            maxLength={28}
            onChange={(e) => updateFormField('tabName', e.target.value)}
            placeholder="Alex Morgan"
            className={inputClassName}
          />
        </div>

        {/* Independent Tab Contact */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="tab-contact" className="text-xs font-medium text-slate-700">
              Tab Contact
            </label>
            <div className="flex items-center gap-2">
              {tabContact !== bannerPhone.slice(0, 26) && bannerPhone.trim().length > 0 ? (
                <button
                  type="button"
                  onClick={handleSyncBannerPhone}
                  className="text-[11px] font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded"
                >
                  Use banner phone
                </button>
              ) : null}
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {tabContact.length}/26
              </span>
            </div>
          </div>
          <input
            id="tab-contact"
            type="text"
            value={tabContact}
            maxLength={26}
            onChange={(e) => updateFormField('tabContact', e.target.value)}
            placeholder="(555) 234-5678 or @handle"
            className={inputClassName}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Tear-Off Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 24–32 lb (90–120 gsm) matte paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% Actual Size
          </strong>
          Turn off &ldquo;Fit to Page&rdquo; in your PDF viewer so the 36 pt margins, dog-bone
          banner, and tear-off strip spacing print cleanly to scale.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Snip Along Dotted Lines
          </strong>
          Cut vertically up each dotted divider before posting so passersby can tear off a clean
          contact strip with one hand.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Best Paper for Posting
          </strong>
          Use standard 24–28 lb paper (or colored stock with Ink Saver) rather than stiff cardstock
          so tear-off tabs detach smoothly outdoors.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Dog Walker Flyer Maker"
      toolSubtitle="Customize headlines, service info, tear-off tabs & print themes"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <DogWalkerFlyerCanvas
          headlineTop={headlineTop}
          headlineBottom={headlineBottom}
          descriptionLine1={descriptionLine1}
          descriptionLine2={descriptionLine2}
          serviceHighlight={serviceHighlight}
          bannerPhone={bannerPhone}
          tabCount={tabCount}
          tabName={tabName}
          tabContact={tabContact}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
