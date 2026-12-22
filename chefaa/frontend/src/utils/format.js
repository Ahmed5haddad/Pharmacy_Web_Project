export const money = (n) => `${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })} EGP`
export const date = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
