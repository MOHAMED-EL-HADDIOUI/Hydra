import { Link } from 'react-router-dom'
import { Home, ArrowLeft, Search, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GlassCard } from '@/components/ui/glass-card'
import { useI18n } from '@/i18n'

export default function NotFoundPage() {
  const { t } = useI18n()
  
  return (
    <div className="flex justify-center py-16 animate-in fade-in zoom-in-95 duration-700">
      <GlassCard
        variant="gradient"
        rounded="lg"
        className="relative overflow-hidden max-w-2xl w-full"
      >
        {/* Decorative gradient orbs */}
        <div className="absolute -left-16 -top-16 size-64 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 blur-3xl opacity-50" />
        <div className="absolute -right-16 -bottom-16 size-64 rounded-full bg-gradient-to-br from-pink-500/20 to-primary/20 blur-3xl opacity-50" />

        <div className="relative text-center py-12 px-8 space-y-8">
          {/* 404 Display */}
          <div className="space-y-4">
            <div className="inline-flex items-center justify-center">
              <div className="relative">
                {/* Animated background */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-purple-500/20 to-pink-500/20 blur-3xl animate-pulse" />
                
                {/* 404 Text */}
                <h1 className="relative text-8xl sm:text-9xl font-extrabold tracking-tighter">
                  <span className="bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
                    404
                  </span>
                </h1>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {t('notFound.title')}
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground max-w-md mx-auto leading-relaxed">
                {t('notFound.description')}
              </p>
            </div>
          </div>

          {/* Suggestions */}
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="size-4" />
              <span>Here are some helpful links</span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/">
                <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20">
                  <Home className="size-4" />
                  {t('errors.goHome')}
                </Button>
              </Link>
              <Link to="/playground">
                <Button variant="outline" size="lg" className="rounded-xl backdrop-blur-sm">
                  <Search className="size-4" />
                  Try Playground
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="lg"
                onClick={() => window.history.back()}
                className="rounded-xl"
              >
                <ArrowLeft className="size-4" />
                Go Back
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="pt-6 border-t border-border/50">
            <p className="text-sm text-muted-foreground mb-3">
              Popular pages:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
              <Link to="/keys" className="text-primary hover:underline">
                API Keys
              </Link>
              <span className="text-muted-foreground">•</span>
              <Link to="/models" className="text-primary hover:underline">
                Models
              </Link>
              <span className="text-muted-foreground">•</span>
              <Link to="/analytics" className="text-primary hover:underline">
                Analytics
              </Link>
              <span className="text-muted-foreground">•</span>
              <Link to="/agents" className="text-primary hover:underline">
                Agents
              </Link>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
