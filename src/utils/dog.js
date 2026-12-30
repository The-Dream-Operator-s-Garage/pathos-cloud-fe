import { formatNumber } from 'src/i18n'

// DOG amounts as text. DOG has four decimals; a JavaScript subtraction can
// answer 0.09999999999999964 for 0.1, so every amount on screen goes through
// here: 99.9, never 99.90000001.

export const DOG_DECIMALS = 4

/** '1,234.5', in the chosen language's form: grouped, at most four decimals, no trailing zeros. '0' for what is not a number. */
export const fmtDog = (x) => formatNumber(x, { maximumFractionDigits: DOG_DECIMALS })
