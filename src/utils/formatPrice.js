export const DEFAULT_LOCALE = 'es-AR'
export const DEFAULT_CURRENCY = 'ARS'

export const CURRENCY_OPTIONS = [
  { code: 'ARS', label: 'ARS ($) - Peso argentino' },
  { code: 'USD', label: 'USD ($) - Dólar estadounidense' },
  { code: 'UYU', label: 'UYU ($) - Peso uruguayo' },
  { code: 'CLP', label: 'CLP ($) - Peso chileno' },
  { code: 'MXN', label: 'MXN ($) - Peso mexicano' },
  { code: 'EUR', label: 'EUR (€) - Euro' },
]

export const LOCALE_OPTIONS = [
  { code: 'es-AR', label: 'Español (Argentina)' },
  { code: 'es-UY', label: 'Español (Uruguay)' },
  { code: 'es-CL', label: 'Español (Chile)' },
  { code: 'es-MX', label: 'Español (México)' },
  { code: 'es-ES', label: 'Español (España)' },
  { code: 'en-US', label: 'English (US)' },
]

export function normalizePrice(value, showDecimals = false) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric) || numeric < 0) return 0
  return showDecimals ? Math.round(numeric * 100) / 100 : Math.round(numeric)
}

export function formatPrice(price, options = {}) {
  const numeric = Number(price)
  const safeValue = Number.isFinite(numeric) ? numeric : 0
  const locale = options.locale || DEFAULT_LOCALE
  const currency = options.currency || DEFAULT_CURRENCY
  const showDecimals = Boolean(options.showDecimals)
  const fractionDigits = showDecimals ? 2 : 0

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(safeValue)
  } catch {
    return `$${safeValue.toFixed(fractionDigits)}`
  }
}

