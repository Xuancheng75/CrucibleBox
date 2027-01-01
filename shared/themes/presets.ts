import type { ThemeTokens, ToolboxTheme } from '../types/theme.types'

export const LEGACY_FONT =
  "Inter, 'Segoe UI Variable', 'Segoe UI', MiSans, 'PingFang SC', 'Microsoft YaHei UI', 'Noto Sans SC', sans-serif"

export const DEFAULT_FONT =
  "'HarmonyOS Sans SC', 'HarmonyOS Sans', 'Microsoft YaHei UI', sans-serif"

export function createLightTokens(
  primary: string,
  primaryHover: string,
  primaryBg: string
): ThemeTokens {
  return {
    colorBg: '#fafafa',
    colorBgLayout: '#f5f6fa',
    colorBgContainer: '#ffffff',
    colorBgElevated: '#ffffff',
    colorPrimary: primary,
    colorPrimaryHover: primaryHover,
    colorPrimaryBg: primaryBg,
    colorText: '#333333',
    colorTextSecondary: '#888888',
    colorTextTertiary: '#c0c0c0',
    colorBorder: '#e8e8e8',
    colorBorderSecondary: '#f0f0f0',
    colorSuccess: '#32825c',
    colorSuccessBg: '#f6ffed',
    colorWarning: '#a76c17',
    colorWarningBg: '#fffbe6',
    colorError: '#c84646',
    colorErrorBg: '#fff2f0',
    colorLink: '#6366f1',
    borderRadius: 10,
    fontFamily: DEFAULT_FONT
  }
}

export function createDarkTokens(
  primary: string,
  primaryHover: string,
  primaryBg: string
): ThemeTokens {
  return {
    colorBg: '#181818',
    colorBgLayout: '#141414',
    colorBgContainer: '#202020',
    colorBgElevated: '#282828',
    colorPrimary: primary,
    colorPrimaryHover: primaryHover,
    colorPrimaryBg: primaryBg,
    colorText: '#e8e8e8',
    colorTextSecondary: '#9c9c9c',
    colorTextTertiary: '#6b6b6b',
    colorBorder: '#363636',
    colorBorderSecondary: '#303030',
    colorSuccess: '#49aa19',
    colorSuccessBg: '#162312',
    colorWarning: '#d89614',
    colorWarningBg: '#2b2111',
    colorError: '#dc4446',
    colorErrorBg: '#2a1215',
    colorLink: '#818cf8',
    borderRadius: 10,
    fontFamily: DEFAULT_FONT
  }
}

function createBlueWorkbenchTokens(): ThemeTokens {
  return {
    ...createLightTokens('#365fb4', '#244c99', '#dbe7ff'),
    colorBg: '#f8f9fe',
    colorBgLayout: '#f1f4fa',
    colorBgContainer: '#ffffff',
    colorBgElevated: '#ffffff',
    colorText: '#1d2637',
    colorTextSecondary: '#515d72',
    colorTextTertiary: '#637188',
    colorBorder: '#cad2e1',
    colorBorderSecondary: '#e1e6f1',
    colorLink: '#365fb4',
    borderRadius: 16
  }
}

export const PRESET_THEMES: ToolboxTheme[] = [
  {
    id: 'light',
    name: '蓝白工作台',
    mode: 'light',
    tokens: createBlueWorkbenchTokens()
  },
  {
    id: 'dark',
    name: '深色',
    mode: 'dark',
    tokens: {
      ...createDarkTokens('#adc7ff', '#d9e5ff', '#233d68'),
      colorBgLayout: '#11151e',
      colorBgContainer: '#1c202b',
      colorBgElevated: '#262d3b',
      colorTextSecondary: '#bec6d7',
      colorTextTertiary: '#9da9c0',
      borderRadius: 16
    }
  }
]

export const DEFAULT_THEME: ToolboxTheme = PRESET_THEMES[0]

export function getPresetTheme(id: string): ToolboxTheme | undefined {
  return PRESET_THEMES.find((theme) => theme.id === id)
}

export function isPresetTheme(id: string): boolean {
  return getPresetTheme(id) !== undefined
}
