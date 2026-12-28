import { theme } from 'ant-design-vue'

/** Ant Design tokens for dark mode. The matching CSS variables are in `style.css`; change both together. */
const DARK = {
  page: '#12161c',
  surface: '#1c222b',
  overlay: '#2a323e',
  border: '#3a4454',
  control: '#66738a',
  text: '#e8ecf1',
  textSecondary: '#b4bdc9',
  textMuted: '#939eae',
  primary: '#6cb4ff',
  primarySolid: '#2f72d6',
  primarySoft: '#223a57'
}

const solid = {
  colorPrimary: DARK.primarySolid,
  colorPrimaryHover: '#4384e4',
  colorPrimaryActive: '#2660b8',
  colorPrimaryBorder: DARK.primarySolid
}

const darkToken = {
  colorBgLayout: DARK.page,
  colorBgContainer: DARK.surface,
  colorBgElevated: DARK.overlay,
  colorBgSpotlight: '#3d4859',
  colorBorder: DARK.control,
  colorBorderSecondary: DARK.border,
  colorText: DARK.text,
  colorTextSecondary: DARK.textSecondary,
  colorTextTertiary: DARK.textMuted,
  colorTextQuaternary: '#828da0',
  colorPrimary: DARK.primary,
  colorPrimaryHover: '#94c8ff',
  colorPrimaryActive: '#4a9cf0',
  colorPrimaryText: DARK.primary,
  colorPrimaryBg: DARK.primarySoft,
  colorPrimaryBgHover: '#2a4768',
  colorPrimaryBorder: '#3f6796',
  colorInfo: DARK.primary,
  colorInfoText: DARK.primary,
  colorInfoBg: DARK.primarySoft,
  colorInfoBorder: '#3f6796',
  colorSuccess: '#5fd49a',
  colorWarning: '#f2bd5a',
  colorError: '#ff8f8f',
  colorErrorHover: '#ffb0b0',
  colorErrorBorderHover: '#ffb0b0',
  colorErrorBg: '#46272d',
  colorBgContainerDisabled: '#252c37',
  colorTextDisabled: DARK.textMuted
}

type Algorithm = typeof theme.darkAlgorithm

// Runs after Ant Design's own algorithm, which would otherwise dim the brand colours.
const darkPalette: Algorithm = (seed, map) => ({ ...(map ?? theme.darkAlgorithm(seed)), ...darkToken })

export const createTheme = (isDark: boolean, fontSize: number) => ({
  algorithm: isDark ? [theme.darkAlgorithm, darkPalette] : theme.defaultAlgorithm,
  token: {
    fontSize,
    fontSizeSM: Math.max(12, fontSize - 2),
    controlHeight: fontSize * 2 + 4,
    ...(isDark && darkToken)
  },
  // Filled controls carry white text or marks, so they need a deeper blue than links do.
  components: isDark ? { Button: solid, Switch: { ...solid, colorTextQuaternary: '#5c687b', colorTextTertiary: DARK.control }, Checkbox: solid, Radio: solid, Steps: solid } : {}
})
