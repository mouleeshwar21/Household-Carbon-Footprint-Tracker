export type AppThemeId = 'sapphire' | 'obsidian' | 'sage' | 'aurora' | 'alabaster' | 'nordic';

export interface AppThemeConfig {
  id: AppThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  swatches: [string, string, string];
  chartPrimary: string;
  chartSecondary: string;
  chartAccent: string;
  chartGrid: string;
  chartText: string;
  tooltipBg: string;
  tooltipBorder: string;
}

export const APP_THEMES: Record<AppThemeId, AppThemeConfig> = {
  sapphire: {
    id: 'sapphire',
    name: 'Ocean Blue & White',
    tagline: 'Glowing Blue Accents & Frosted White Glass',
    isDark: false,
    swatches: ['#e8f1ff', '#1e3a8a', '#3b82f6'],
    chartPrimary: '#2563eb',
    chartSecondary: '#06b6d4',
    chartAccent: '#6366f1',
    chartGrid: '#e2e8f0',
    chartText: '#475569',
    tooltipBg: 'rgba(255, 255, 255, 0.96)',
    tooltipBorder: 'rgba(59, 130, 246, 0.3)',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Forest Night',
    tagline: 'Deep Forest Slate & Lime Accents',
    isDark: true,
    swatches: ['#0b1611', '#1b5e3c', '#c4f153'],
    chartPrimary: '#c4f153',
    chartSecondary: '#7bb63c',
    chartAccent: '#468c48',
    chartGrid: 'rgba(255, 255, 255, 0.08)',
    chartText: '#9fb0a4',
    tooltipBg: '#12231b',
    tooltipBorder: 'rgba(196, 241, 83, 0.24)',
  },
  sage: {
    id: 'sage',
    name: 'EcoTrack Forest',
    tagline: 'Warm Cream, Deep Forest & Lime',
    isDark: false,
    swatches: ['#f6f4ee', '#1b5e3c', '#c4f153'],
    chartPrimary: '#1f6440',
    chartSecondary: '#7bb63c',
    chartAccent: '#b8e841',
    chartGrid: '#efece5',
    chartText: '#5d6b62',
    tooltipBg: '#ffffff',
    tooltipBorder: '#e7e4dc',
  },
  aurora: {
    id: 'aurora',
    name: 'Midnight Aurora',
    tagline: 'Deep Cyber Blue & Electric Cyan',
    isDark: true,
    swatches: ['#090d16', '#1e3a8a', '#38bdf8'],
    chartPrimary: '#38bdf8',
    chartSecondary: '#818cf8',
    chartAccent: '#2dd4bf',
    chartGrid: 'rgba(255, 255, 255, 0.08)',
    chartText: '#94a3b8',
    tooltipBg: '#0f172a',
    tooltipBorder: 'rgba(56, 189, 248, 0.3)',
  },
  alabaster: {
    id: 'alabaster',
    name: 'Warm Alabaster',
    tagline: 'Editorial Sand, Espresso & Terracotta',
    isDark: false,
    swatches: ['#f3efe6', '#26211d', '#d97706'],
    chartPrimary: '#b45309',
    chartSecondary: '#0d9488',
    chartAccent: '#e11d48',
    chartGrid: '#e7e2d8',
    chartText: '#57534e',
    tooltipBg: '#fffdf9',
    tooltipBorder: '#e7e2d8',
  },
  nordic: {
    id: 'nordic',
    name: 'Nordic Frost',
    tagline: 'Crisp Arctic Slate & Deep Navy',
    isDark: false,
    swatches: ['#eef2f6', '#0f172a', '#0284c7'],
    chartPrimary: '#0284c7',
    chartSecondary: '#059669',
    chartAccent: '#6366f1',
    chartGrid: '#e2e8f0',
    chartText: '#475569',
    tooltipBg: '#ffffff',
    tooltipBorder: '#e2e8f0',
  },
};

export const THEME_LIST: AppThemeConfig[] = Object.values(APP_THEMES);
