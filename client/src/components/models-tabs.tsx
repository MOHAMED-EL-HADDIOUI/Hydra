import { NavLink } from 'react-router-dom'
import { MessageSquare, Database, Image as ImageIcon, Music, Sparkles } from 'lucide-react'
import { useI18n } from '@/i18n'

export function ModelsTabs() {
  const { t } = useI18n()
  
  const tabs = [
    { to: '/models/chat', labelKey: 'models.chatModelsTab', icon: MessageSquare },
    { to: '/models/embeddings', labelKey: 'models.embeddingsTab', icon: Database },
    { to: '/models/image', labelKey: 'models.imageTab', icon: ImageIcon },
    { to: '/models/audio', labelKey: 'models.audioTab', icon: Music },
    { to: '/models/fusion', labelKey: 'models.fusionTab', icon: Sparkles },
  ]

  return (
    <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl border border-border/40 bg-background/60 backdrop-blur-md shadow-sm">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 ${
              isActive
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25 scale-[1.02]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
            }`
          }
        >
          <tab.icon className="size-3.5" />
          <span>{t(tab.labelKey)}</span>
        </NavLink>
      ))}
    </div>
  )
}
