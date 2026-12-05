import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useColorScheme, type TextStyle } from 'react-native';

import type { AppColorPresetId, AppearanceMode } from '@/types/models';
import { kvStorage } from '@/utils/kv-storage';

export interface SemanticColorTokens {
  bg: {
    canvas: string;
    surface: string;
    surfaceElevated: string;
    surfaceSubtle: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
  brand: {
    primary: string;
    onPrimary: string;
    soft: string;
    onSoft: string;
    heroPill: string;
  };
  border: {
    subtle: string;
  };
  status: {
    success: string;
    successSoft: string;
    warning: string;
    warningSoft: string;
    error: string;
    errorSoft: string;
  };
}

export interface AppColorPreset {
  id: AppColorPresetId;
  name: string;
  description: string;
  previewPrimary: string;
  previewSoft: string;
  light: SemanticColorTokens;
  dark: SemanticColorTokens;
}

const SHARED_STATUS_LIGHT = {
  success: '#2E8B57',
  successSoft: '#E7F5ED',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  error: '#C93B2B',
  errorSoft: '#FDECEC',
};

const SHARED_STATUS_DARK = {
  success: '#4ADE80',
  successSoft: '#143325',
  warning: '#FBBF24',
  warningSoft: '#3A2B12',
  error: '#F87171',
  errorSoft: '#3B1A1A',
};

export const APP_COLOR_PRESETS: Record<AppColorPresetId, AppColorPreset> = {
  lavender: {
    id: 'lavender',
    name: '柔霧薰衣草紫',
    description: '預設溫潤紫白與鳶尾紫主調',
    previewPrimary: '#6E5F93',
    previewSoft: '#E4DCFA',
    light: {
      bg: {
        canvas: '#FDFCFE',
        surface: '#F6F4FA',
        surfaceElevated: '#FFFFFF',
        surfaceSubtle: '#EFEBF7',
      },
      text: {
        primary: '#1F1D2B',
        secondary: '#6F6B7E',
        tertiary: '#9E99AD',
      },
      brand: {
        primary: '#6E5F93',
        onPrimary: '#FFFFFF',
        soft: '#E4DCFA',
        onSoft: '#382D54',
        heroPill: 'rgba(255, 255, 255, 0.22)',
      },
      border: { subtle: '#EAE6F3' },
      status: SHARED_STATUS_LIGHT,
    },
    dark: {
      bg: {
        canvas: '#13111A',
        surface: '#1E1B29',
        surfaceElevated: '#262235',
        surfaceSubtle: '#2A2538',
      },
      text: {
        primary: '#F4F2FA',
        secondary: '#A7A2B8',
        tertiary: '#6E6980',
      },
      brand: {
        primary: '#8C7BB8',
        onPrimary: '#FFFFFF',
        soft: '#352D4D',
        onSoft: '#E9E2FF',
        heroPill: 'rgba(255, 255, 255, 0.18)',
      },
      border: { subtle: '#2F2A3E' },
      status: SHARED_STATUS_DARK,
    },
  },
  ocean: {
    id: 'ocean',
    name: '海鹽霧藍',
    description: '清爽理性的莫蘭迪灰藍風格',
    previewPrimary: '#4A6FA5',
    previewSoft: '#DCE9FA',
    light: {
      bg: {
        canvas: '#FCFDFF',
        surface: '#F3F6FA',
        surfaceElevated: '#FFFFFF',
        surfaceSubtle: '#E8EFF7',
      },
      text: {
        primary: '#1A2230',
        secondary: '#647084',
        tertiary: '#95A0B2',
      },
      brand: {
        primary: '#4A6FA5',
        onPrimary: '#FFFFFF',
        soft: '#DCE9FA',
        onSoft: '#243C61',
        heroPill: 'rgba(255, 255, 255, 0.22)',
      },
      border: { subtle: '#E4ECF5' },
      status: SHARED_STATUS_LIGHT,
    },
    dark: {
      bg: {
        canvas: '#10141C',
        surface: '#1A202C',
        surfaceElevated: '#222A3A',
        surfaceSubtle: '#253042',
      },
      text: {
        primary: '#F1F5FB',
        secondary: '#9EAAC0',
        tertiary: '#68758C',
      },
      brand: {
        primary: '#6B93CC',
        onPrimary: '#FFFFFF',
        soft: '#273A57',
        onSoft: '#DCEBFF',
        heroPill: 'rgba(255, 255, 255, 0.18)',
      },
      border: { subtle: '#2B364A' },
      status: SHARED_STATUS_DARK,
    },
  },
  sage: {
    id: 'sage',
    name: '抹茶森綠',
    description: '舒緩護眼的鼠尾草綠調',
    previewPrimary: '#4E7A65',
    previewSoft: '#DCEFE4',
    light: {
      bg: {
        canvas: '#FCFDFC',
        surface: '#F3F7F4',
        surfaceElevated: '#FFFFFF',
        surfaceSubtle: '#E7F0EA',
      },
      text: {
        primary: '#1B2620',
        secondary: '#62736A',
        tertiary: '#93A39A',
      },
      brand: {
        primary: '#4E7A65',
        onPrimary: '#FFFFFF',
        soft: '#DCEFE4',
        onSoft: '#234233',
        heroPill: 'rgba(255, 255, 255, 0.22)',
      },
      border: { subtle: '#E2ECE6' },
      status: SHARED_STATUS_LIGHT,
    },
    dark: {
      bg: {
        canvas: '#101714',
        surface: '#19241F',
        surfaceElevated: '#213029',
        surfaceSubtle: '#24362E',
      },
      text: {
        primary: '#F0F7F3',
        secondary: '#9CB2A6',
        tertiary: '#667D71',
      },
      brand: {
        primary: '#6DA389',
        onPrimary: '#FFFFFF',
        soft: '#244234',
        onSoft: '#DDF5E8',
        heroPill: 'rgba(255, 255, 255, 0.18)',
      },
      border: { subtle: '#2A3D34' },
      status: SHARED_STATUS_DARK,
    },
  },
  sand: {
    id: 'sand',
    name: '暖杏奶茶',
    description: '溫馨柔和的燕麥焦糖色系',
    previewPrimary: '#8C6D53',
    previewSoft: '#F3E7DA',
    light: {
      bg: {
        canvas: '#FFFDFB',
        surface: '#F9F5F0',
        surfaceElevated: '#FFFFFF',
        surfaceSubtle: '#F2EAE1',
      },
      text: {
        primary: '#29211B',
        secondary: '#7A6C61',
        tertiary: '#A89B90',
      },
      brand: {
        primary: '#8C6D53',
        onPrimary: '#FFFFFF',
        soft: '#F3E7DA',
        onSoft: '#4A3525',
        heroPill: 'rgba(255, 255, 255, 0.22)',
      },
      border: { subtle: '#EFE6DC' },
      status: SHARED_STATUS_LIGHT,
    },
    dark: {
      bg: {
        canvas: '#171310',
        surface: '#241E19',
        surfaceElevated: '#2F2721',
        surfaceSubtle: '#342B24',
      },
      text: {
        primary: '#FAF5F0',
        secondary: '#B8A99D',
        tertiary: '#807166',
      },
      brand: {
        primary: '#B38E6E',
        onPrimary: '#FFFFFF',
        soft: '#453528',
        onSoft: '#F7E9DC',
        heroPill: 'rgba(255, 255, 255, 0.18)',
      },
      border: { subtle: '#3D332B' },
      status: SHARED_STATUS_DARK,
    },
  },
  rose: {
    id: 'rose',
    name: '玫瑰豆沙',
    description: '低飽和氣質乾燥玫瑰色系',
    previewPrimary: '#945B6E',
    previewSoft: '#F5E1E8',
    light: {
      bg: {
        canvas: '#FFFCFD',
        surface: '#FAF4F6',
        surfaceElevated: '#FFFFFF',
        surfaceSubtle: '#F3E8EC',
      },
      text: {
        primary: '#291D21',
        secondary: '#7C6870',
        tertiary: '#AB989F',
      },
      brand: {
        primary: '#945B6E',
        onPrimary: '#FFFFFF',
        soft: '#F5E1E8',
        onSoft: '#4D2835',
        heroPill: 'rgba(255, 255, 255, 0.22)',
      },
      border: { subtle: '#F0E3E8' },
      status: SHARED_STATUS_LIGHT,
    },
    dark: {
      bg: {
        canvas: '#171114',
        surface: '#241B1F',
        surfaceElevated: '#2E2228',
        surfaceSubtle: '#36272E',
      },
      text: {
        primary: '#FAF2F5',
        secondary: '#B8A0AA',
        tertiary: '#806A73',
      },
      brand: {
        primary: '#BA7B90',
        onPrimary: '#FFFFFF',
        soft: '#4A2B36',
        onSoft: '#FAE3EB',
        heroPill: 'rgba(255, 255, 255, 0.18)',
      },
      border: { subtle: '#3D2D34' },
      status: SHARED_STATUS_DARK,
    },
  },
};

export const APP_COLOR_PRESET_LIST: AppColorPreset[] = Object.values(APP_COLOR_PRESETS);

export const Space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const IconSize = {
  sm: 16,
  md: 20,
  lg: 24,
} as const;

export const ICON_STROKE_WIDTH = 1.75;

export const Typography: Record<
  'display' | 'title' | 'headline' | 'body' | 'caption' | 'micro',
  TextStyle
> = {
  display: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  headline: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  micro: {
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 14,
  },
};

export const Elevation = {
  cardLight: '0 2px 8px rgba(31, 29, 43, 0.04)',
  heroLight: '0 8px 20px rgba(31, 29, 43, 0.14)',
  fabLight: '0 6px 16px rgba(31, 29, 43, 0.18)',
  toast: '0 8px 20px rgba(31, 29, 43, 0.20)',
} as const;

const STORAGE_KEY_COLOR_PRESET = 'cpr_v1_color_preset';
const STORAGE_KEY_APPEARANCE = 'cpr_v1_appearance_mode';

interface DesignSystemContextValue {
  colorPresetId: AppColorPresetId;
  appearanceMode: AppearanceMode;
  setColorPresetId: (id: AppColorPresetId) => void;
  setAppearanceMode: (mode: AppearanceMode) => void;
}

const DesignSystemContext = createContext<DesignSystemContextValue>({
  colorPresetId: 'lavender',
  appearanceMode: 'system',
  setColorPresetId: () => {},
  setAppearanceMode: () => {},
});

export function DesignSystemProvider({ children }: { children: React.ReactNode }) {
  const [colorPresetId, setColorPresetIdState] = useState<AppColorPresetId>(() => {
    const savedPreset = kvStorage.getItem(STORAGE_KEY_COLOR_PRESET) as AppColorPresetId | null;
    return savedPreset && savedPreset in APP_COLOR_PRESETS ? savedPreset : 'lavender';
  });
  const [appearanceMode, setAppearanceModeState] = useState<AppearanceMode>(() => {
    const savedMode = kvStorage.getItem(STORAGE_KEY_APPEARANCE) as AppearanceMode | null;
    return savedMode === 'system' || savedMode === 'light' || savedMode === 'dark'
      ? savedMode
      : 'system';
  });

  const setColorPresetId = useCallback((id: AppColorPresetId) => {
    setColorPresetIdState(id);
    kvStorage.setItem(STORAGE_KEY_COLOR_PRESET, id);
  }, []);

  const setAppearanceMode = useCallback((mode: AppearanceMode) => {
    setAppearanceModeState(mode);
    kvStorage.setItem(STORAGE_KEY_APPEARANCE, mode);
  }, []);

  const value = useMemo(
    () => ({
      colorPresetId,
      appearanceMode,
      setColorPresetId,
      setAppearanceMode,
    }),
    [colorPresetId, appearanceMode, setColorPresetId, setAppearanceMode]
  );

  return React.createElement(DesignSystemContext.Provider, { value }, children);
}

export function useDesignSystem() {
  const systemScheme = useColorScheme();
  const { colorPresetId, appearanceMode, setColorPresetId, setAppearanceMode } =
    useContext(DesignSystemContext);

  const isDark =
    appearanceMode === 'dark' ||
    (appearanceMode === 'system' && systemScheme === 'dark');

  const preset = APP_COLOR_PRESETS[colorPresetId] ?? APP_COLOR_PRESETS.lavender;
  const colors = isDark ? preset.dark : preset.light;

  return {
    isDark,
    colorPresetId,
    appearanceMode,
    setColorPresetId,
    setAppearanceMode,
    colors,
    space: Space,
    radius: Radius,
    type: Typography,
    iconSize: IconSize,
    strokeWidth: ICON_STROKE_WIDTH,
    cardShadow: isDark ? undefined : Elevation.cardLight,
    heroShadow: isDark ? undefined : Elevation.heroLight,
    fabShadow: isDark ? undefined : Elevation.fabLight,
    overlayColor: isDark ? 'rgba(0, 0, 0, 0.65)' : 'rgba(19, 17, 26, 0.45)',
  };
}
