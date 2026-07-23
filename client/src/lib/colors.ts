/**
 * Hydra Design System - Color Configuration
 * Centralized color scheme for consistent UI/UX
 */

// Status color classes - semantic meaning
export const statusColors = {
  success: {
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    border: 'border-emerald-500/30',
    text: 'text-emerald-600 dark:text-emerald-400',
    hover: 'hover:bg-emerald-500/20',
    solid: 'bg-emerald-500',
  },
  warning: {
    bg: 'bg-amber-500/10 dark:bg-amber-500/20',
    border: 'border-amber-500/30',
    text: 'text-amber-600 dark:text-amber-400',
    hover: 'hover:bg-amber-500/20',
    solid: 'bg-amber-500',
  },
  error: {
    bg: 'bg-red-500/10 dark:bg-red-500/20',
    border: 'border-red-500/30',
    text: 'text-red-600 dark:text-red-400',
    hover: 'hover:bg-red-500/20',
    solid: 'bg-red-500',
  },
  info: {
    bg: 'bg-blue-500/10 dark:bg-blue-500/20',
    border: 'border-blue-500/30',
    text: 'text-blue-600 dark:text-blue-400',
    hover: 'hover:bg-blue-500/20',
    solid: 'bg-blue-500',
  },
} as const

// Platform color classes - provider specific
export const platformColors = {
  google: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-600 dark:text-blue-400',
    badge: 'bg-blue-500/20 text-blue-700 dark:text-blue-300',
  },
  openai: {
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
  },
  anthropic: {
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30',
    text: 'text-orange-600 dark:text-orange-400',
    badge: 'bg-orange-500/20 text-orange-700 dark:text-orange-300',
  },
  default: {
    bg: 'bg-primary/10',
    border: 'border-primary/30',
    text: 'text-primary',
    badge: 'bg-primary/20 text-primary',
  },
} as const

// Gradient classes - visual hierarchy
export const gradients = {
  primary: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500',
  primarySubtle: 'bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10',
  blue: 'bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500',
  blueSubtle: 'bg-gradient-to-br from-blue-500/10 via-cyan-500/10 to-teal-500/10',
  warm: 'bg-gradient-to-r from-amber-500 via-orange-500 to-red-500',
  warmSubtle: 'bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-red-500/10',
  cool: 'bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500',
  coolSubtle: 'bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-indigo-500/10',
} as const

// Interactive state colors
export const interactive = {
  hover: 'hover:bg-primary/10 transition-colors',
  active: 'active:bg-primary/20',
  focus: 'focus:ring-2 focus:ring-primary focus:ring-offset-2',
  disabled: 'disabled:opacity-50 disabled:cursor-not-allowed',
} as const

// Badge colors - for status, tags, labels
export const badgeColors = {
  primary: 'bg-primary/10 text-primary border-primary/20',
  success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  error: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
  info: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  neutral: 'bg-muted/50 text-muted-foreground border-border/50',
} as const

// Icon colors - semantic meanings
export const iconColors = {
  primary: 'text-indigo-500',
  success: 'text-emerald-500',
  warning: 'text-amber-500',
  error: 'text-red-500',
  info: 'text-blue-500',
  muted: 'text-muted-foreground',
} as const

// Helper function to get platform color
export function getPlatformColor(platform: string) {
  const normalized = platform.toLowerCase()
  if (normalized.includes('google') || normalized.includes('gemini')) {
    return platformColors.google
  }
  if (normalized.includes('openai') || normalized.includes('gpt')) {
    return platformColors.openai
  }
  if (normalized.includes('anthropic') || normalized.includes('claude')) {
    return platformColors.anthropic
  }
  return platformColors.default
}

// Helper function to get status color
export function getStatusColor(status: 'success' | 'warning' | 'error' | 'info') {
  return statusColors[status]
}
