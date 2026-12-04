import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** True in the GitHub Pages build, where there is no server. */
export const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === '1'

/** usePathname() without a trailing slash ('/citizen/' → '/citizen'), for route checks. */
export function trimSlash(pathname: string | null) {
  return pathname && pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname || '/'
}

/** Prefix a /public asset path with the deploy base path (e.g. /nirodh-drug-sentinel). */
export function asset(path: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${path}`
}
