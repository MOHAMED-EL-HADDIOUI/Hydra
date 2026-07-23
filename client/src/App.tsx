import { useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate, NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ChevronDown, Languages, Menu, MoreHorizontal, Moon, Search, Sun } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AuthGate } from '@/components/auth-gate'
import { Background3D } from '@/components/background-3d'
import { CommandPalette, openCommandPalette } from '@/components/command-palette'
import { Footer } from '@/components/footer'
import { ErrorBoundary } from '@/components/error-boundary'
import { Toaster } from '@/components/toaster'
import { I18nProvider, useI18n, SUPPORTED_LOCALES, type Locale } from '@/i18n'
import { logout } from '@/lib/api'
import { toast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import KeysPage from '@/pages/KeysPage'
import PlaygroundPage from '@/pages/PlaygroundPage'
import FallbackPage from '@/pages/FallbackPage'
import FallbackChainPage from '@/pages/FallbackChainPage'
import ModelDetailPage from '@/pages/ModelDetailPage'
import FusionPage from '@/pages/FusionPage'
import EmbeddingsPage from '@/pages/EmbeddingsPage'
import ImagePage from '@/pages/ImagePage'
import AudioPage from '@/pages/AudioPage'
import MediaDetailPage from '@/pages/MediaDetailPage'
import EmbeddingDetailPage from '@/pages/EmbeddingDetailPage'
import AnalyticsPage from '@/pages/AnalyticsPage'
import AgentsPage from '@/pages/AgentsPage'
import AgentDetailPage from '@/pages/AgentDetailPage'

import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'

// Every failed mutation surfaces as an error toast, so no action fails
// silently. A page that already shows the failure inline can opt out with
// `meta: { silenceToast: true }` on the mutation.
const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.meta?.silenceToast) return
      toast.error(error instanceof Error ? error.message : String(error))
    },
  }),
})

const navItems = [
  { to: '/home', labelKey: 'nav.home' },
  { to: '/models', labelKey: 'nav.models' },
  { to: '/playground', labelKey: 'nav.playground' },
  { to: '/agents', labelKey: 'nav.agents' },
  { to: '/keys', labelKey: 'nav.keys' },
  { to: '/analytics', labelKey: 'nav.analytics' },
]

// The five modality pages behind "Models"; surfaced in the nav dropdown and
// the mobile submenu so Fusion/Embeddings/Image/Audio are discoverable without
// first landing on the chat table.
const modelItems = [
  { to: '/models/chat', labelKey: 'models.chatModelsTab' },
  { to: '/fallback-chain', labelKey: 'models.fallbackChainTab' },
  { to: '/models/embeddings', labelKey: 'models.embeddingsTab' },
  { to: '/models/image', labelKey: 'models.imageTab' },
  { to: '/models/audio', labelKey: 'models.audioTab' },
  { to: '/models/fusion', labelKey: 'models.fusionTab' },
]

const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform)

function getPreferredDarkMode() {
  if (typeof window === 'undefined') {
    return false
  }

  const stored = localStorage.getItem('theme')
  return stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)
}

function NavItem({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `relative text-sm px-1 py-4 transition-colors ${
          isActive
            ? 'text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-foreground'
            : 'text-muted-foreground hover:text-foreground'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

function useDarkMode() {
  const [dark, setDark] = useState(getPreferredDarkMode)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  function toggle() {
    setDark((current) => {
      const next = !current
      localStorage.setItem('theme', next ? 'dark' : 'light')
      return next
    })
  }

  return { dark, toggle }
}

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5 group transition-all">
      <div className="relative flex items-center justify-center p-1 rounded-xl bg-primary/10 border border-primary/20 group-hover:scale-105 group-hover:border-primary/50 transition-all duration-300 shadow-md shadow-primary/10">
        <img src="/favicon.svg" alt="Hydra Logo" className="size-6 drop-shadow" />
      </div>
      <span className="font-bold tracking-tight text-base bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
        Hydra
      </span>
    </Link>
  )
}

// True when the dashboard runs inside the desktop shell (Electron preload
// sets this). The navbar then doubles as the window title bar: draggable,
// padded for the macOS traffic lights, and without the web-only Sign out.
const isDesktopApp = typeof window !== 'undefined' && (window as any).__HYDRA_DESKTOP__ === true

// The preload's own early classList.add can be lost (it may run before this
// document exists), so the client claims the class itself at module load —
// before the first React paint — keeping html.desktop CSS (transparent body,
// glass backdrop) reliable.
if (isDesktopApp) {
  document.documentElement.classList.add('desktop')
}

// Language picker as a dropdown submenu, shared by the desktop (⋯) and mobile
// (☰) menus. Radio items show a check on the active locale; selecting one calls
// setLocale, which persists and re-renders every t() synchronously.
function LanguageSubMenu() {
  const { locale, setLocale, t } = useI18n()
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="gap-2">
        <Languages className="size-4" />
        <span>{t('nav.language')}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuRadioGroup value={locale} onValueChange={(v) => setLocale(v as Locale)}>
          {SUPPORTED_LOCALES.map((code) => (
            <DropdownMenuRadioItem key={code} value={code}>
              {t(`languages.${code}`)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}

function Navbar() {
  const { dark, toggle } = useDarkMode()
  const { t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()

  function isActiveRoute(to: string) {
    return location.pathname === to
  }

  return (
    <header
      // In the desktop shell the body backdrop is already translucent glass;
      // a lighter wash keeps the title bar from looking more solid than the page.
      className={cn(
        'sticky top-0 z-40 border-b backdrop-blur-xl transition-all',
        isDesktopApp ? 'bg-background/30 border-border/30' : 'bg-background/70 border-border/50',
        'shadow-sm'
      )}
      style={isDesktopApp ? ({ WebkitAppRegion: 'drag' } as React.CSSProperties) : undefined}
    >
      <div
        className={cn(
          'mx-auto flex max-w-6xl items-center px-4 sm:px-6',
          isDesktopApp ? 'pl-20 sm:pl-20' : ''
        )}
        style={isDesktopApp ? { minHeight: 52 } : undefined}
      >
        <Brand />
        <nav
          className="ml-10 hidden items-center gap-6 md:flex"
          style={isDesktopApp ? ({ WebkitAppRegion: 'no-drag' } as React.CSSProperties) : undefined}
        >
          {navItems.map((item) =>
            item.to === '/models' ? (
              // Split control: the label navigates, the chevron reveals the
              // five modality pages hiding behind "Models".
              <div key={item.to} className="flex items-center gap-0.5">
                <NavItem to={item.to}>{t(item.labelKey)}</NavItem>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label={t('nav.modelsMenu')}
                    className="rounded-md p-1 text-muted-foreground transition-all hover:text-foreground hover:bg-primary/5"
                  >
                    <ChevronDown className="size-3.5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-44 backdrop-blur-xl bg-background/95 border-border/50">
                    {modelItems.map((m) => (
                      <DropdownMenuItem 
                        key={m.to} 
                        onClick={() => navigate(m.to)}
                        className="cursor-pointer transition-colors hover:bg-primary/10"
                      >
                        {t(m.labelKey)}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <NavItem key={item.to} to={item.to}>
                {t(item.labelKey)}
              </NavItem>
            ),
          )}
        </nav>
        <div
          className="ml-auto hidden items-center gap-1 md:flex"
          style={isDesktopApp ? ({ WebkitAppRegion: 'no-drag' } as React.CSSProperties) : undefined}
        >
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label={t('palette.title')}
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'sm' }),
              'transition-all hover:bg-primary/10'
            )}
          >
            <Search className="size-3.5" />
            <kbd className="text-[10px] text-muted-foreground ml-2 px-1.5 py-0.5 rounded bg-muted">
              {isMac ? '⌘K' : 'Ctrl K'}
            </kbd>
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'icon' }),
                'transition-all hover:bg-primary/10'
              )}
              aria-label={t('nav.openMenu')}
            >
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 backdrop-blur-xl bg-background/95 border-border/50">
              <DropdownMenuItem 
                onClick={toggle} 
                className="justify-between cursor-pointer transition-colors hover:bg-primary/10"
              >
                <span>{t('nav.theme')}</span>
                {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </DropdownMenuItem>
              <LanguageSubMenu />
              {!isDesktopApp && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => logout()}
                    className="cursor-pointer transition-colors hover:bg-red-500/10 text-red-600 dark:text-red-400"
                  >
                    {t('nav.signOut')}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="ml-auto md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'icon' }),
                'transition-all hover:bg-primary/10'
              )}
              aria-label={t('nav.openMenu')}
            >
              <Menu />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 backdrop-blur-xl bg-background/95 border-border/50">
              <DropdownMenuGroup>
                {navItems.map((item) =>
                  item.to === '/models' ? (
                    <DropdownMenuSub key={item.to}>
                      <DropdownMenuSubTrigger
                        className={cn(
                          location.pathname.startsWith('/models') && 'bg-primary/10 text-primary font-medium',
                          'cursor-pointer'
                        )}
                      >
                        {t(item.labelKey)}
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className="backdrop-blur-xl bg-background/95 border-border/50">
                        {modelItems.map((m) => (
                          <DropdownMenuItem 
                            key={m.to} 
                            onClick={() => navigate(m.to)}
                            className="cursor-pointer transition-colors hover:bg-primary/10"
                          >
                            {t(m.labelKey)}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                  ) : (
                    <DropdownMenuItem
                      key={item.to}
                      onClick={() => navigate(item.to)}
                      className={cn(
                        isActiveRoute(item.to) && 'bg-primary/10 text-primary font-medium',
                        'cursor-pointer transition-colors hover:bg-primary/10'
                      )}
                    >
                      {t(item.labelKey)}
                    </DropdownMenuItem>
                  ),
                )}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem 
                  onClick={toggle} 
                  className="justify-between cursor-pointer transition-colors hover:bg-primary/10"
                >
                  <span>{t('nav.theme')}</span>
                  {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </DropdownMenuItem>
                <LanguageSubMenu />
                {!isDesktopApp && (
                  <DropdownMenuItem 
                    onClick={() => logout()}
                    className="cursor-pointer transition-colors hover:bg-red-500/10 text-red-600 dark:text-red-400"
                  >
                    {t('nav.signOut')}
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

// Keyed by pathname so navigating away from a crashed page resets the boundary.
function PageBoundary({ children }: { children: ReactNode }) {
  const location = useLocation()
  return <ErrorBoundary key={location.pathname}>{children}</ErrorBoundary>
}

// Dynamic background variant based on route - must be inside Router
function DynamicBackground() {
  const location = useLocation()
  
  let variant: 'constellation' | 'particles' | 'waves' | 'grid' | 'gradient-mesh' | 'quantum-nebula' = 'quantum-nebula'
  
  if (location.pathname === '/home' || location.pathname === '/') {
    variant = 'quantum-nebula'
  } else if (location.pathname.startsWith('/playground')) {
    variant = 'particles'
  } else if (location.pathname.startsWith('/analytics')) {
    variant = 'waves'
  } else if (location.pathname.startsWith('/models') || location.pathname.startsWith('/fallback')) {
    variant = 'grid'
  } else if (location.pathname.startsWith('/agents')) {
    variant = 'constellation'
  } else if (location.pathname.startsWith('/keys')) {
    variant = 'grid'
  }
  
  return (
    <Background3D 
      variant={variant}
      intensity="high"
    />
  )
}

function AppContent() {
  return (
    <div className={`min-h-screen flex flex-col relative z-0 ${isDesktopApp ? 'desktop-backdrop' : 'bg-background/80'}`}>
      <DynamicBackground />
      <Navbar />
      <main className="relative z-10 flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        <PageBoundary>
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/models" element={<Navigate to="/models/chat" replace />} />
            <Route path="/models/chat" element={<FallbackPage />} />
            <Route path="/models/chat/:id" element={<ModelDetailPage />} />
            <Route path="/models/fusion" element={<FusionPage />} />
            <Route path="/models/embeddings" element={<EmbeddingsPage />} />
            <Route path="/models/embeddings/:id" element={<EmbeddingDetailPage />} />
            <Route path="/models/image" element={<ImagePage />} />
            <Route path="/models/image/:id" element={<MediaDetailPage modality="image" />} />
            <Route path="/models/audio" element={<AudioPage />} />
            <Route path="/models/audio/:id" element={<MediaDetailPage modality="audio" />} />
            <Route path="/playground" element={<PlaygroundPage />} />
            <Route path="/agents" element={<AgentsPage />} />
            <Route path="/agents/:id" element={<AgentDetailPage />} />
            <Route path="/keys" element={<KeysPage />} />
            <Route path="/fallback" element={<Navigate to="/models/chat" replace />} />
            <Route path="/fallback-chain" element={<FallbackChainPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/test" element={<Navigate to="/playground" replace />} />
            <Route path="/health" element={<Navigate to="/keys" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </PageBoundary>
      </main>
      <Footer />
      <CommandPalette />
      <Toaster />
    </div>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <AuthGate>
            <AppContent />
          </AuthGate>
        </BrowserRouter>
      </I18nProvider>
    </QueryClientProvider>
  )
}

export default App
