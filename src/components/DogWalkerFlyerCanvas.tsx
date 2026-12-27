import React from 'react';
import type {
  HostTier,
  PaperConfig,
  TearOffTabCount,
  ThemeId,
  ThemeOption,
} from '../types/print';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp monochrome outline art for low-ink home printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#18181B]', 'bg-[#71717A]'],
  },
  {
    id: 'warm-terracotta',
    name: 'Warm Terracotta',
    description: 'Cream paper, soft peach panel, orange headline & taupe bone',
    isPro: true,
    swatchClasses: ['bg-[#FDFBF2]', 'bg-[#F44E17]', 'bg-[#C2B49F]'],
  },
  {
    id: 'park-sage',
    name: 'Park Sage',
    description: 'Soft mist paper, sage panel, forest type & warm ochre bone',
    isPro: true,
    swatchClasses: ['bg-[#F7FAF6]', 'bg-[#1E5B42]', 'bg-[#C69850]'],
  },
  {
    id: 'classic-navy',
    name: 'Classic Navy',
    description: 'Ivory sheet, slate tint, navy serif headline & brass bone',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#B4925A]'],
  },
];

interface FlyerPalette {
  isOutlineStyle: boolean;
  pageFill: string;
  panelFill: string;
  panelStroke: string;
  panelStrokeWidth: number;
  headlineTopFill: string;
  headlineBottomFill: string;
  bodyTextFill: string;
  highlightTextFill: string;
  highlightRuleStroke: string;
  boneFill: string;
  boneStroke: string;
  boneStrokeWidth: number;
  boneTextFill: string;
  tabDividerStroke: string;
  tabNameFill: string;
  tabContactFill: string;
  // Illustration colors
  skinFill: string;
  sockFill: string;
  bootFill: string;
  bootSoleFill: string;
  dogFill: string;
  dogFarLegFill: string;
  dogEarFill: string;
  collarStroke: string;
  inkStroke: string;
  illustrationOutlineWidth: number;
  // PDF-safe font stacks
  displayFont: string;
  bodyFont: string;
  tabFont: string;
}

const FLYER_PALETTES: Record<ThemeId, FlyerPalette> = {
  'ink-saver': {
    isOutlineStyle: true,
    pageFill: '#FFFFFF',
    panelFill: 'none',
    panelStroke: '#CCCCCC',
    panelStrokeWidth: 0.85,
    headlineTopFill: '#111111',
    headlineBottomFill: '#4A4A4A',
    bodyTextFill: '#2E2E2E',
    highlightTextFill: '#111111',
    highlightRuleStroke: '#B5B5B5',
    boneFill: '#FFFFFF',
    boneStroke: '#1A1A1A',
    boneStrokeWidth: 2,
    boneTextFill: '#111111',
    tabDividerStroke: '#555555',
    tabNameFill: '#111111',
    tabContactFill: '#444444',
    skinFill: '#FFFFFF',
    sockFill: '#EDEDED',
    bootFill: '#E2E2E2',
    bootSoleFill: '#444444',
    dogFill: '#FFFFFF',
    dogFarLegFill: '#F2F2F2',
    dogEarFill: '#EAEAEA',
    collarStroke: '#222222',
    inkStroke: '#181818',
    illustrationOutlineWidth: 1.75,
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    tabFont: '"Helvetica", Arial, sans-serif',
  },
  'warm-terracotta': {
    isOutlineStyle: false,
    pageFill: '#FDFBF2',
    panelFill: '#FDE4D3',
    panelStroke: 'none',
    panelStrokeWidth: 0,
    headlineTopFill: '#F44E17',
    headlineBottomFill: '#F9835A',
    bodyTextFill: '#6E5546',
    highlightTextFill: '#8E492B',
    highlightRuleStroke: '#E7BFA7',
    boneFill: '#C2B49F',
    boneStroke: 'none',
    boneStrokeWidth: 0,
    boneTextFill: '#FFFFFF',
    tabDividerStroke: '#6D6257',
    tabNameFill: '#2E231D',
    tabContactFill: '#54443A',
    skinFill: '#F49D52',
    sockFill: '#EE6D24',
    bootFill: '#925B33',
    bootSoleFill: '#683E20',
    dogFill: '#844D27',
    dogFarLegFill: '#6F3F1E',
    dogEarFill: '#784421',
    collarStroke: '#F25C1F',
    inkStroke: '#1F1510',
    illustrationOutlineWidth: 0,
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    tabFont: '"Helvetica", Arial, sans-serif',
  },
  'park-sage': {
    isOutlineStyle: false,
    pageFill: '#F7FAF6',
    panelFill: '#DFECE1',
    panelStroke: 'none',
    panelStrokeWidth: 0,
    headlineTopFill: '#1E5B42',
    headlineBottomFill: '#4D8768',
    bodyTextFill: '#3B5246',
    highlightTextFill: '#245841',
    highlightRuleStroke: '#B7D0BC',
    boneFill: '#C69850',
    boneStroke: 'none',
    boneStrokeWidth: 0,
    boneTextFill: '#FFFFFF',
    tabDividerStroke: '#576E60',
    tabNameFill: '#1A3428',
    tabContactFill: '#3F5A4D',
    skinFill: '#E8A56C',
    sockFill: '#2B6E51',
    bootFill: '#8A5D3B',
    bootSoleFill: '#5B3B24',
    dogFill: '#9B6535',
    dogFarLegFill: '#805128',
    dogEarFill: '#8B592D',
    collarStroke: '#D49A3A',
    inkStroke: '#19261F',
    illustrationOutlineWidth: 0,
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    tabFont: '"Helvetica", Arial, sans-serif',
  },
  'classic-navy': {
    isOutlineStyle: false,
    pageFill: '#FFFFFF',
    panelFill: '#E9EFF6',
    panelStroke: 'none',
    panelStrokeWidth: 0,
    headlineTopFill: '#1B365D',
    headlineBottomFill: '#4D6E94',
    bodyTextFill: '#334763',
    highlightTextFill: '#1B365D',
    highlightRuleStroke: '#C1CFDF',
    boneFill: '#B4925A',
    boneStroke: 'none',
    boneStrokeWidth: 0,
    boneTextFill: '#FFFFFF',
    tabDividerStroke: '#5E6E82',
    tabNameFill: '#162844',
    tabContactFill: '#445874',
    skinFill: '#E7A672',
    sockFill: '#254776',
    bootFill: '#6B442B',
    bootSoleFill: '#422818',
    dogFill: '#7D4B2A',
    dogFarLegFill: '#633A1E',
    dogEarFill: '#6E4124',
    collarStroke: '#C29B57',
    inkStroke: '#152030',
    illustrationOutlineWidth: 0,
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    tabFont: '"Helvetica", Arial, sans-serif',
  },
};

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

function fitFontSize(
  text: string,
  maxWidthPt: number,
  maxFontSize: number,
  minFontSize: number,
  avgCharWidthRatio: number
): number {
  const len = Math.max(1, text.length);
  const estimated = maxWidthPt / (len * avgCharWidthRatio);
  return Math.max(minFontSize, Math.min(maxFontSize, Math.round(estimated * 10) / 10));
}

export interface DogWalkerFlyerCanvasProps {
  headlineTop: string;
  headlineBottom: string;
  descriptionLine1: string;
  descriptionLine2: string;
  serviceHighlight: string;
  bannerPhone: string;
  tabCount: TearOffTabCount;
  tabName: string;
  tabContact: string;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

/**
 * Pure-vector editorial illustration of walking boots, ribbed socks, and a trotting dog on a leash.
 * Built exclusively from flat SVG primitives & clean strokes so svg2pdf.js renders every detail sharply.
 */
function WalkingDogIllustration({
  palette,
  x,
  y,
  scale,
}: {
  palette: FlyerPalette;
  x: number;
  y: number;
  scale: number;
}) {
  const outlineStroke = palette.isOutlineStyle ? palette.inkStroke : 'none';
  const outlineW = palette.illustrationOutlineWidth;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Leash sweeping cleanly from top margin down to collar */}
      <path
        d="M 278 2 Q 308 26 346 45"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinecap="round"
      />

      {/* === BACK (LEFT) LEG === */}
      {/* Upper calf */}
      <path
        d="M 118 0 L 166 0 C 165 20 156 38 144 54 L 122 86 L 94 69 L 114 34 C 117 22 119 11 118 0 Z"
        fill={palette.skinFill}
        stroke={outlineStroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />
      {/* Subtle knee contour line */}
      <path
        d="M 136 22 Q 145 31 139 42"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={1.1}
        strokeLinecap="round"
      />

      {/* Back Ribbed Sock */}
      <path
        d="M 90 65 L 128 89 L 83 136 L 51 112 Z"
        fill={palette.sockFill}
        stroke={outlineStroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />
      {/* Sock ribbing strokes */}
      <line
        x1={95}
        y1={76}
        x2={64}
        y2={111}
        stroke={palette.inkStroke}
        strokeWidth={1.15}
        strokeLinecap="round"
      />
      <line
        x1={104}
        y1={82}
        x2={72}
        y2={118}
        stroke={palette.inkStroke}
        strokeWidth={1.15}
        strokeLinecap="round"
      />
      <line
        x1={113}
        y1={88}
        x2={80}
        y2={125}
        stroke={palette.inkStroke}
        strokeWidth={1.15}
        strokeLinecap="round"
      />

      {/* Back Laced Boot (angled heel-up in stride) */}
      <path
        d="M 48 109 L 82 132 L 106 141 C 120 146 125 156 118 163 C 111 169 96 165 81 158 L 32 134 C 34 123 41 115 48 109 Z"
        fill={palette.bootFill}
        stroke={outlineStroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />
      {/* Back Boot Sole */}
      <path
        d="M 32 132 L 62 146 L 66 143 L 82 151 C 96 158 111 162 118 158 L 117 163 C 109 169 94 165 78 157 L 31 135 Z"
        fill={palette.bootSoleFill}
      />
      {/* Back Boot Laces & Accent */}
      <line
        x1={79}
        y1={139}
        x2={88}
        y2={135}
        stroke={palette.inkStroke}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <line
        x1={86}
        y1={143}
        x2={95}
        y2={139}
        stroke={palette.inkStroke}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <line
        x1={93}
        y1={146}
        x2={102}
        y2={142}
        stroke={palette.inkStroke}
        strokeWidth={1.7}
        strokeLinecap="round"
      />

      {/* === FRONT (RIGHT) LEG === */}
      {/* Upper calf */}
      <path
        d="M 164 0 L 201 0 L 214 86 L 185 90 L 170 36 Z"
        fill={palette.skinFill}
        stroke={outlineStroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />
      {/* Subtle calf crease */}
      <path
        d="M 188 18 Q 196 29 192 42"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={1.1}
        strokeLinecap="round"
      />

      {/* Front Ribbed Sock */}
      <path
        d="M 180 82 L 218 77 L 228 136 L 194 142 Z"
        fill={palette.sockFill}
        stroke={outlineStroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />
      {/* Front Sock ribbing strokes */}
      <line
        x1={191}
        y1={89}
        x2={200}
        y2={134}
        stroke={palette.inkStroke}
        strokeWidth={1.15}
        strokeLinecap="round"
      />
      <line
        x1={200}
        y1={87}
        x2={209}
        y2={133}
        stroke={palette.inkStroke}
        strokeWidth={1.15}
        strokeLinecap="round"
      />
      <line
        x1={209}
        y1={86}
        x2={218}
        y2={131}
        stroke={palette.inkStroke}
        strokeWidth={1.15}
        strokeLinecap="round"
      />

      {/* === TROTTING DOG === */}
      {/* Far Hind Leg (rendered before front shoe & main dog body for natural depth) */}
      <path
        d="M 254 90 L 240 124 L 235 144 C 234 150 242 152 246 146 L 256 128 L 270 94 Z"
        fill={palette.dogFarLegFill}
        stroke={outlineStroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />

      {/* Far Front Leg (stepping forward-right) */}
      <path
        d="M 334 90 L 348 128 L 357 148 C 360 154 369 152 367 145 L 358 122 L 350 86 Z"
        fill={palette.dogFarLegFill}
        stroke={outlineStroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />

      {/* Wagging Tail */}
      <path
        d="M 248 63 C 230 56 216 40 212 24 C 210 16 219 12 226 19 C 236 30 242 43 255 52 Z"
        fill={palette.dogFill}
        stroke={outlineStroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />

      {/* Main Dog Silhouette: Body, Near Hind Leg, Trotting Near Front Leg, Neck & Head */}
      <path
        d="M 248 56 C 264 50 294 52 320 49 C 334 47 344 42 351 32 C 357 22 367 14 379 14 C 389 14 396 20 402 24 C 409 26 416 28 416 34 C 416 40 407 44 396 44 C 389 44 385 48 380 56 L 368 78 C 362 90 356 98 352 106 L 343 128 L 327 146 C 321 153 313 148 317 140 L 328 122 L 330 102 C 316 104 294 103 278 100 L 272 128 L 266 150 C 264 156 254 156 255 148 L 258 124 L 254 96 C 242 84 239 64 248 56 Z"
        fill={palette.dogFill}
        stroke={outlineStroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />

      {/* Floppy Dog Ear */}
      <path
        d="M 366 20 C 358 24 351 36 351 44 C 351 50 359 51 365 44 C 371 37 374 27 371 21 Z"
        fill={palette.dogEarFill}
        stroke={palette.inkStroke}
        strokeWidth={1.35}
        strokeLinejoin="round"
      />

      {/* Dog Collar */}
      <line
        x1={346}
        y1={45}
        x2={369}
        y2={56}
        stroke={palette.collarStroke}
        strokeWidth={5.2}
        strokeLinecap="round"
      />

      {/* Dog Facial Details (Eye & Nose) */}
      <circle cx={389} cy={25} r={1.8} fill={palette.inkStroke} />
      <circle cx={414} cy={31} r={2.4} fill={palette.inkStroke} />

      {/* Editorial Ink Accent Lines on Dog */}
      <path
        d="M 284 94 C 296 81 314 78 334 74"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={1.35}
        strokeLinecap="round"
      />
      <path
        d="M 255 128 L 266 98"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={1.35}
        strokeLinecap="round"
      />
      <path
        d="M 341 96 L 338 124"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={1.35}
        strokeLinecap="round"
      />

      {/* === FRONT LACED BOOT (foreground overlapping toe cleanly) === */}
      <path
        d="M 191 135 L 228 129 L 243 133 C 263 131 278 136 277 145 C 276 153 261 157 238 160 L 198 165 L 191 135 Z"
        fill={palette.bootFill}
        stroke={outlineStroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />
      {/* Front Boot Sole */}
      <path
        d="M 196 158 L 222 155 L 227 152 L 242 151 C 258 149 272 146 277 142 L 276 147 C 270 153 256 157 236 160 L 198 165 Z"
        fill={palette.bootSoleFill}
      />
      {/* Front Boot Laces */}
      <line
        x1={231}
        y1={141}
        x2={236}
        y2={134}
        stroke={palette.inkStroke}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <line
        x1={239}
        y1={141}
        x2={244}
        y2={134}
        stroke={palette.inkStroke}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <line
        x1={247}
        y1={141}
        x2={252}
        y2={134}
        stroke={palette.inkStroke}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Single closed symmetric dog-bone vector path centered at (0, 0), spanning width 500 (-250..250) and height 76 (-38..38).
 * Works cleanly for both flat fills (Pro themes) and crisp continuous strokes (Ink Saver).
 */
const DOG_BONE_PATH =
  'M -204 -23 L 204 -23 C 211 -36 229 -41 241 -30 C 252 -21 250 -5 237 0 C 250 5 252 21 241 30 C 229 41 211 36 204 23 L -204 23 C -211 36 -229 41 -241 30 C -252 21 -250 5 -237 0 C -250 -5 -252 -21 -241 -30 C -229 -41 -211 -36 -204 -23 Z';

export function DogWalkerFlyerCanvas({
  headlineTop,
  headlineBottom,
  descriptionLine1,
  descriptionLine2,
  serviceHighlight,
  bannerPhone,
  tabCount,
  tabName,
  tabContact,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: DogWalkerFlyerCanvasProps) {
  const palette = FLYER_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const isA4 = paper.id === 'a4';
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  // Normalized safe text values
  const safeTopHeadline = clampText(headlineTop || 'DOG', 16).toUpperCase();
  const safeBottomHeadline = clampText(headlineBottom || 'WALKERS', 20).toUpperCase();
  const safeDesc1 = clampText(descriptionLine1, 56);
  const safeDesc2 = clampText(descriptionLine2, 56);
  const safeHighlight = clampText(serviceHighlight, 68);
  const safeBannerPhone = clampText(bannerPhone || '(555) 234-5678', 24);
  const safeTabName = clampText(tabName, 28);
  const safeTabContact = clampText(tabContact, 26);

  // Proportional vertical coordinates calibrated cleanly for both US Letter and A4
  const extraH = Math.max(0, heightPt - 792); // 0 on Letter, ~49.89 on A4
  const illusScale = isA4 ? 0.94 : 0.96;
  const illusW = 440 * illusScale;
  const illusX = centerX - illusW / 2 - 4;
  const illusY = innerY + (isA4 ? 4 : 0);

  // Center backdrop rectangle behind typography and upper edge of bone
  const panelW = innerW * 0.8;
  const panelX = centerX - panelW / 2;
  const panelTopY = illusY + 130 * illusScale;
  const boneCenterY = innerY + 494 + extraH * 0.56;
  const panelBottomY = boneCenterY + 6;
  const panelH = panelBottomY - panelTopY;

  // Adaptive headline typography
  const topHeadlineMaxW = Math.min(innerW - 10, panelW + 44);
  const bottomHeadlineMaxW = Math.min(innerW - 14, panelW + 34);
  const isSerifTheme = themeId === 'classic-navy';

  const topFontSize = fitFontSize(
    safeTopHeadline,
    topHeadlineMaxW,
    isSerifTheme ? 104 : 114,
    38,
    isSerifTheme ? 0.68 : 0.72
  );
  const bottomFontSize = fitFontSize(
    safeBottomHeadline,
    bottomHeadlineMaxW,
    isSerifTheme ? 50 : 54,
    24,
    isSerifTheme ? 0.68 : 0.73
  );

  // Vertically position headlines & description inside the backdrop panel
  const headlineTopY = panelTopY + 34 + topFontSize * 0.84;
  const headlineBottomY = headlineTopY + bottomFontSize * 1.04 + 6;

  const hasHighlight = safeHighlight.length > 0;
  const descCenterZoneTop = headlineBottomY + 14;
  const descCenterZoneBottom = boneCenterY - 40;
  const descCenterMidY = (descCenterZoneTop + descCenterZoneBottom) / 2;

  const desc1Y = hasHighlight ? descCenterMidY - 22 : descCenterMidY - 7;
  const desc2Y = hasHighlight ? descCenterMidY - 3 : descCenterMidY + 13;
  const highlightRuleY = descCenterMidY + 13;
  const highlightTextY = descCenterMidY + 30;

  const highlightFontSize = fitFontSize(safeHighlight || ' ', panelW - 36, 10.5, 8.2, 0.54);

  // Dog bone scaling & phone typography
  const boneScaleX = Math.min(1.03, (innerW - 18) / 500);
  const boneScaleY = 1.0;
  const boneTextMaxW = 396 * boneScaleX;
  const bonePhoneFontSize = fitFontSize(safeBannerPhone, boneTextMaxW, 33, 17, 0.63);

  // Tear-off tabs row geometry
  const tabTopY = boneCenterY + 70 + extraH * 0.14;
  const tabBottomY = innerY + innerH;
  const tabHeight = Math.max(124, tabBottomY - tabTopY);
  const tabWidth = innerW / tabCount;

  // Watermark rests quietly centered between the bone lobes and the tear-off tabs
  const watermarkY = (boneCenterY + 39 + tabTopY) / 2 + 2;

  // Tear-off strip typography sizing (rotated -90 deg: text length runs along tabHeight)
  const maxTabStrLen = Math.max(safeTabName.length, safeTabContact.length, 12);
  const tabMaxLengthPt = tabHeight - 16;
  const baseTabFontMax = tabCount === 11 ? 9.5 : tabCount === 9 ? 10.5 : 11.5;
  const tabFontSize = fitFontSize(
    'M'.repeat(maxTabStrLen),
    tabMaxLengthPt,
    baseTabFontMax,
    7.4,
    0.55
  );
  const hasBothTabLines = safeTabName.length > 0 && safeTabContact.length > 0;
  const tabLineOffset = tabFontSize * 0.72;

  const aspectClass = isA4 ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';
  const tabs = Array.from({ length: tabCount }, (_, idx) => idx);

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${safeTopHeadline} ${safeBottomHeadline} printable tear-off flyer`}
      >
        {/* Full-bleed flat background sheet */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* Centered editorial backdrop panel */}
        <rect
          x={panelX}
          y={panelTopY}
          width={panelW}
          height={panelH}
          fill={palette.panelFill}
          stroke={palette.panelStroke}
          strokeWidth={palette.panelStrokeWidth}
        />

        {/* Top Walking Legs & Leashed Dog Vector Illustration */}
        <WalkingDogIllustration
          palette={palette}
          x={illusX}
          y={illusY}
          scale={illusScale}
        />

        {/* Giant Stacked Headline */}
        <text
          x={centerX}
          y={headlineTopY}
          fill={palette.headlineTopFill}
          fontFamily={palette.displayFont}
          fontSize={topFontSize}
          fontWeight={700}
          letterSpacing={safeTopHeadline.length <= 5 ? 1.5 : 0.5}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {safeTopHeadline}
        </text>

        <text
          x={centerX}
          y={headlineBottomY}
          fill={palette.headlineBottomFill}
          fontFamily={palette.displayFont}
          fontSize={bottomFontSize}
          fontWeight={700}
          letterSpacing={safeBottomHeadline.length <= 10 ? 2 : 0.8}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {safeBottomHeadline}
        </text>

        {/* Promotional Description Copy */}
        {safeDesc1 ? (
          <text
            x={centerX}
            y={desc1Y}
            fill={palette.bodyTextFill}
            fontFamily={palette.bodyFont}
            fontSize={13.5}
            fontWeight={400}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {safeDesc1}
          </text>
        ) : null}

        {safeDesc2 ? (
          <text
            x={centerX}
            y={desc2Y}
            fill={palette.bodyTextFill}
            fontFamily={palette.bodyFont}
            fontSize={13.5}
            fontWeight={400}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {safeDesc2}
          </text>
        ) : null}

        {/* Optional Service Highlight Line (rates / schedule / neighborhood) */}
        {hasHighlight ? (
          <g>
            <line
              x1={centerX - 38}
              y1={highlightRuleY}
              x2={centerX + 38}
              y2={highlightRuleY}
              stroke={palette.highlightRuleStroke}
              strokeWidth={0.9}
              strokeLinecap="round"
            />
            <text
              x={centerX}
              y={highlightTextY}
              fill={palette.highlightTextFill}
              fontFamily={palette.bodyFont}
              fontSize={highlightFontSize}
              fontWeight={700}
              letterSpacing={0.25}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {safeHighlight}
            </text>
          </g>
        ) : null}

        {/* Sculpted Dog-Bone Phone Banner */}
        <g transform={`translate(${centerX}, ${boneCenterY}) scale(${boneScaleX}, ${boneScaleY})`}>
          <path
            d={DOG_BONE_PATH}
            fill={palette.boneFill}
            stroke={palette.boneStroke}
            strokeWidth={palette.boneStrokeWidth}
            strokeLinejoin="round"
          />
        </g>

        <text
          x={centerX}
          y={boneCenterY + 1}
          fill={palette.boneTextFill}
          fontFamily={palette.displayFont}
          fontSize={bonePhoneFontSize}
          fontWeight={700}
          letterSpacing={1.2}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {safeBannerPhone}
        </text>

        {/* Conditional Free-Tier Centered Credit (Ink Saver + Free tier ONLY) */}
        {showFreeWatermark ? (
          <text
            x={centerX}
            y={watermarkY}
            fill="#8E8E8E"
            fontFamily={palette.tabFont}
            fontSize={7.8}
            fontWeight={400}
            letterSpacing={0.45}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}

        {/* Bottom Vertical Tear-Off Tabs Row */}
        <g>
          {tabs.map((tabIdx) => {
            const tabCenterX = innerX + (tabIdx + 0.5) * tabWidth;
            const tabCenterY = tabTopY + tabHeight / 2;
            const dividerX = innerX + tabIdx * tabWidth;

            return (
              <g key={tabIdx}>
                {/* Dotted vertical cut guide strictly between adjacent tabs */}
                {tabIdx > 0 ? (
                  <line
                    x1={dividerX}
                    y1={tabTopY}
                    x2={dividerX}
                    y2={tabBottomY}
                    stroke={palette.tabDividerStroke}
                    strokeWidth={1.15}
                    strokeDasharray="1.4 3.4"
                    strokeLinecap="round"
                  />
                ) : null}

                {/* Rotated -90 deg contact lines reading cleanly bottom-to-top */}
                <g transform={`translate(${tabCenterX}, ${tabCenterY}) rotate(-90)`}>
                  {safeTabName ? (
                    <text
                      x={0}
                      y={hasBothTabLines ? -tabLineOffset : 0}
                      fill={palette.tabNameFill}
                      fontFamily={palette.tabFont}
                      fontSize={tabFontSize}
                      fontWeight={700}
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {safeTabName}
                    </text>
                  ) : null}

                  {safeTabContact ? (
                    <text
                      x={0}
                      y={hasBothTabLines ? tabLineOffset : 0}
                      fill={palette.tabContactFill}
                      fontFamily={palette.tabFont}
                      fontSize={tabFontSize * 0.96}
                      fontWeight={400}
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {safeTabContact}
                    </text>
                  ) : null}
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
