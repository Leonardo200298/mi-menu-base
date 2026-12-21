const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/

export const DEFAULT_THEME = {
  cream: '#FAF7F2',
  paper: '#FFFDF9',
  ink: '#1F1B18',
  muted: '#6E655E',
  line: '#E7DFD3',
  terracotta: '#9A4A2E',
  terracottaSoft: '#F4E7E1',
  sage: '#3D614D',
  sageSoft: '#E8F0EB',
}

const THEME_VARIABLE_MAP = {
  cream: '--color-cream',
  paper: '--color-paper',
  ink: '--color-ink',
  muted: '--color-muted',
  line: '--color-line',
  terracotta: '--color-terracotta',
  terracottaSoft: '--color-terracotta-soft',
  sage: '--color-sage',
  sageSoft: '--color-sage-soft',
}

export const THEME_PRESETS = [
  {
    id: 'editorial',
    label: 'Editorial (Base)',
    colors: { ...DEFAULT_THEME },
  },
  {
    id: 'bistro',
    label: 'Bistró Oliva',
    colors: {
      cream: '#F6F7F4',
      paper: '#FFFFFF',
      ink: '#1C2420',
      muted: '#5B6660',
      line: '#DCE2DC',
      terracotta: '#2F5D46',
      terracottaSoft: '#E4EFE9',
      sage: '#8A5A2B',
      sageSoft: '#F4ECE2',
    },
  },
  {
    id: 'marino',
    label: 'Costa Marino',
    colors: {
      cream: '#F4F7FA',
      paper: '#FFFFFF',
      ink: '#162230',
      muted: '#546578',
      line: '#D8E2EC',
      terracotta: '#1E4E79',
      terracottaSoft: '#E4EEF7',
      sage: '#2F6B55',
      sageSoft: '#E4F2EC',
    },
  },
  {
    id: 'nocturno',
    label: 'Nocturno',
    colors: {
      cream: '#141312',
      paper: '#1D1B19',
      ink: '#F4EFE8',
      muted: '#B2A99E',
      line: '#34302C',
      terracotta: '#D98862',
      terracottaSoft: '#2E211A',
      sage: '#78B392',
      sageSoft: '#1A2B22',
    },
  },
]

export function isValidHexColor(value) {
  return typeof value === 'string' && HEX_COLOR_PATTERN.test(value.trim())
}

function hexToRgb(hex) {
  const clean = hex.trim().slice(1)
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  }
}

function rgbToHex({ r, g, b }) {
  const toByte = (channel) => Math.max(0, Math.min(255, Math.round(channel))).toString(16).padStart(2, '0')
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`.toUpperCase()
}

export function mixHexColors(foregroundHex, backgroundHex, weight = 0.14) {
  if (!isValidHexColor(foregroundHex) || !isValidHexColor(backgroundHex)) {
    return DEFAULT_THEME.terracottaSoft
  }
  const fg = hexToRgb(foregroundHex)
  const bg = hexToRgb(backgroundHex)
  return rgbToHex({
    r: fg.r * weight + bg.r * (1 - weight),
    g: fg.g * weight + bg.g * (1 - weight),
    b: fg.b * weight + bg.b * (1 - weight),
  })
}

export function getThemeStyle(theme) {
  if (!theme || typeof theme !== 'object') return undefined

  const style = {}
  for (const [tokenKey, cssVar] of Object.entries(THEME_VARIABLE_MAP)) {
    const rawValue = theme[tokenKey]
    if (isValidHexColor(rawValue)) {
      style[cssVar] = rawValue.trim()
    }
  }

  return Object.keys(style).length > 0 ? style : undefined
}

