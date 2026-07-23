import { useState, useEffect, useRef } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft, Bot, Save, Trash2, MessageSquare, Send, Loader2,
  Clock, Coins, Settings, History, ChevronDown, User, Cpu
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch } from '@/lib/api'
import { toast } from '@/lib/toast'
import { useI18n } from '@/i18n'
import type { Agent, AgentSession, AgentMessage, AgentUpdate, Platform } from '../../../shared/types'

const PLATFORMS: { value: string; label: string }[] = [
  { value: 'google', label: 'Google AI Studio' },
  { value: 'groq', label: 'Groq' },
  { value: 'cerebras', label: 'Cerebras' },
  { value: 'nvidia', label: 'NVIDIA NIM' },
  { value: 'mistral', label: 'Mistral' },
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'github', label: 'GitHub Models' },
  { value: 'cohere', label: 'Cohere' },
  { value: 'cloudflare', label: 'Cloudflare' },
  { value: 'zhipu', label: 'Zhipu AI' },
  { value: 'ollama', label: 'Ollama Cloud' },
  { value: 'kilo', label: 'Kilo Gateway' },
  { value: 'huggingface', label: 'HuggingFace' },
  { value: 'opencode', label: 'OpenCode Zen' },
  { value: 'agnes', label: 'Agnes AI' },
  { value: 'reka', label: 'Reka' },
  { value: 'mimo', label: 'MiMo AI' },
  { value: 'cline', label: 'Cline AI' },
]

function SettingsPanel({ agent }: { agent: Agent }) {
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const [name, setName] = useState(agent.name)
  const [description, setDescription] = useState(agent.description)
  const [systemPrompt, setSystemPrompt] = useState(agent.systemPrompt)
  const [platform, setPlatform] = useState(agent.platform || '')
  const [modelId, setModelId] = useState(agent.modelId || '')
  const [temperature, setTemperature] = useState(String(agent.temperature))
  const [maxTokens, setMaxTokens] = useState(String(agent.maxTokens))

  useEffect(() => {
    setName(agent.name)
    setDescription(agent.description)
    setSystemPrompt(agent.systemPrompt)
    setPlatform(agent.platform || '')
    setModelId(agent.modelId || '')
    setTemperature(String(agent.temperature))
    setMaxTokens(String(agent.maxTokens))
  }, [agent])

  const updateMutation = useMutation({
    mutationFn: (data: AgentUpdate) => apiFetch(`/api/agents/${agent.id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] })
      queryClient.invalidateQueries({ queryKey: ['agent', agent.id] })
      toast.success(t('agents.saved'))
    },
    meta: { silenceToast: true },
  })

  function handleSave() {
    updateMutation.mutate({
      name,
      description,
      platform: (platform || undefined) as Platform | undefined,
      modelId: modelId || undefined,
      systemPrompt,
      temperature: parseFloat(temperature) || 0.7,
      maxTokens: parseInt(maxTokens) || 4096,
    })
  }

  return (
    <Card className="rounded-3xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="size-4" />
          {t('agents.configuration')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>{t('agents.name')}</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label>{t('agents.description')}</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>{t('agents.platform')}</Label>
            <Select value={platform} onValueChange={(v) => setPlatform(v ?? '')}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder={t('agents.autoPlatform')} />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="auto">{t('agents.autoPlatform')}</SelectItem>
                {PLATFORMS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{t('agents.model')}</Label>
            <Input
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              placeholder={t('agents.modelPlaceholder')}
              className="rounded-xl"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>{t('agents.temperature')}</Label>
            <Input
              type="number"
              step="0.1"
              min="0"
              max="2"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label>{t('agents.maxTokens')}</Label>
            <Input
              type="number"
              min="1"
              max="1000000"
              value={maxTokens}
              onChange={(e) => setMaxTokens(e.target.value)}
              className="rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>{t('agents.systemPrompt')}</Label>
          <Textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder={t('agents.systemPromptPlaceholder')}
            className="rounded-xl min-h-[150px]"
            rows={6}
          />
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={updateMutation.isPending} className="rounded-xl">
            <Save className="size-4 mr-2" />
            {updateMutation.isPending ? t('common.saving') : t('agents.save')}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function MessageBubble({ message }: { message: AgentMessage }) {
  const isUser = message.role === 'user'
  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="rounded-xl bg-primary/10 p-2 shrink-0 h-fit">
          <Bot className="size-4 text-primary" />
        </div>
      )}
      <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
        isUser
          ? 'bg-primary text-primary-foreground'
          : 'bg-muted'
      }`}>
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        {message.tokensUsed > 0 && (
          <div className={`flex items-center gap-2 mt-1.5 text-[10px] ${isUser ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
            <Coins className="size-3" />
            <span>{message.tokensUsed.toLocaleString()} tokens</span>
            {message.latencyMs > 0 && (
              <>
                <Clock className="size-3" />
                <span>{(message.latencyMs / 1000).toFixed(1)}s</span>
              </>
            )}
            {message.modelUsed && (
              <>
                <Cpu className="size-3" />
                <span>{message.modelUsed}</span>
              </>
            )}
          </div>
        )}
      </div>
      {isUser && (
        <div className="rounded-xl bg-muted p-2 shrink-0 h-fit">
          <User className="size-4 text-muted-foreground" />
        </div>
      )}
    </div>
  )
}

function RunPanel({ agent }: { agent: Agent }) {
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const [input, setInput] = useState('')
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null)
  const [messages, setMessages] = useState<AgentMessage[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { data: sessionsData } = useQuery({
    queryKey: ['agent-sessions', agent.id],
    queryFn: () => apiFetch<{ sessions: AgentSession[] }>(`/api/agents/${agent.id}/sessions`),
  })

  const runMutation = useMutation({
    mutationFn: ({ message, sessionId }: { message: string; sessionId?: number }) =>
      apiFetch<{ session: AgentSession; userMessage: AgentMessage; assistantMessage: AgentMessage }>(
        `/api/agents/${agent.id}/run`,
        {
          method: 'POST',
          body: JSON.stringify({ message, sessionId }),
        }
      ),
    onSuccess: (data) => {
      setMessages((prev) => [...prev, data.userMessage, data.assistantMessage])
      setCurrentSessionId(data.session.id)
      setInput('')
      queryClient.invalidateQueries({ queryKey: ['agent-sessions', agent.id] })
    },
    onError: (error: any) => {
      toast.error(error?.message || t('agents.runError'))
    },
  })

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || runMutation.isPending) return
    runMutation.mutate({
      message: input.trim(),
      sessionId: currentSessionId || undefined,
    })
  }

  function loadSession(sessionId: number) {
    apiFetch<{ session: AgentSession; messages: AgentMessage[] }>(
      `/api/agents/${agent.id}/sessions/${sessionId}`
    ).then((data) => {
      setMessages(data.messages)
      setCurrentSessionId(sessionId)
    })
  }

  function newSession() {
    setMessages([])
    setCurrentSessionId(null)
  }

  const sessions = sessionsData?.sessions ?? []

  return (
    <Card className="rounded-3xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="size-4" />
            {t('agents.run')}
          </CardTitle>
          <div className="flex items-center gap-2">
            {sessions.length > 0 && (
              <div className="relative">
                <select
                  className="appearance-none rounded-xl border bg-background px-3 py-1.5 pr-8 text-sm"
                  value={currentSessionId || ''}
                  onChange={(e) => {
                    if (e.target.value) {
                      loadSession(parseInt(e.target.value))
                    } else {
                      newSession()
                    }
                  }}
                >
                  <option value="">{t('agents.newSession')}</option>
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name || `Session ${s.id}`}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 size-3 pointer-events-none" />
              </div>
            )}
            <Button variant="outline" size="sm" onClick={newSession} className="rounded-xl">
              {t('agents.newSession')}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-2xl bg-muted/50 p-4 mb-3">
                <MessageSquare className="size-8 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">{t('agents.noMessages')}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('agents.sendFirst')}</p>
            </div>
          )}

          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {runMutation.isPending && (
              <div className="flex gap-3">
                <div className="rounded-xl bg-primary/10 p-2 shrink-0">
                  <Bot className="size-4 text-primary" />
                </div>
                <div className="rounded-2xl bg-muted px-4 py-3">
                  <Loader2 className="size-4 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('agents.messagePlaceholder')}
              className="rounded-xl"
              disabled={runMutation.isPending}
            />
            <Button
              type="submit"
              disabled={!input.trim() || runMutation.isPending}
              className="rounded-xl shrink-0"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  )
}

function HistoryPanel({ agent }: { agent: Agent }) {
  const { t } = useI18n()
  const queryClient = useQueryClient()

  const { data } = useQuery({
    queryKey: ['agent-sessions', agent.id],
    queryFn: () => apiFetch<{ sessions: AgentSession[] }>(`/api/agents/${agent.id}/sessions`),
  })

  const deleteMutation = useMutation({
    mutationFn: (sessionId: number) =>
      apiFetch(`/api/agents/${agent.id}/sessions/${sessionId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-sessions', agent.id] })
      toast.success(t('agents.sessionDeleted'))
    },
    meta: { silenceToast: true },
  })

  const sessions = data?.sessions ?? []

  if (sessions.length === 0) {
    return (
      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="size-4" />
            {t('agents.history')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">{t('agents.noSessions')}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="rounded-3xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="size-4" />
          {t('agents.history')}
        </CardTitle>
        <CardDescription>{sessions.length} {t('agents.sessions')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {sessions.map((session) => (
            <div key={session.id} className="flex items-center justify-between rounded-xl border px-3 py-2">
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{session.name || `Session ${session.id}`}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(session.updatedAt || session.createdAt).toLocaleString()}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 shrink-0"
                onClick={() => {
                  if (confirm(t('agents.confirmDeleteSession'))) {
                    deleteMutation.mutate(session.id)
                  }
                }}
              >
                <Trash2 className="size-3.5 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default function AgentDetailPage() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState<'run' | 'settings' | 'history'>(
    searchParams.get('run') === 'true' ? 'run' : 'settings'
  )

  const { data, isLoading, error } = useQuery({
    queryKey: ['agent', id],
    queryFn: () => apiFetch<{ agent: Agent }>(`/api/agents/${id}`),
    enabled: !!id,
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48 rounded-xl" />
        <Skeleton className="h-[400px] rounded-3xl" />
      </div>
    )
  }

  if (error || !data?.agent) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">{t('agents.notFound')}</p>
        <Button variant="outline" onClick={() => navigate('/agents')} className="mt-4 rounded-xl">
          <ArrowLeft className="size-4 mr-2" />
          {t('agents.backToAgents')}
        </Button>
      </div>
    )
  }

  const agent = data.agent

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/agents')} className="rounded-xl">
          <ArrowLeft className="size-4" />
        </Button>
        <div className="flex items-center gap-2 min-w-0">
          <div className="rounded-xl bg-primary/10 p-2 shrink-0">
            <Bot className="size-4 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight truncate">{agent.name}</h1>
            {agent.description && (
              <p className="text-sm text-muted-foreground truncate">{agent.description}</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-1 rounded-xl border bg-muted/50 p-1 w-fit">
        <button
          onClick={() => setActiveTab('run')}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'run' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <MessageSquare className="size-3.5 mr-1.5 inline" />
          {t('agents.run')}
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'settings' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Settings className="size-3.5 mr-1.5 inline" />
          {t('agents.settings')}
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'history' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <History className="size-3.5 mr-1.5 inline" />
          {t('agents.history')}
        </button>
      </div>

      {activeTab === 'run' && <RunPanel agent={agent} />}
      {activeTab === 'settings' && <SettingsPanel agent={agent} />}
      {activeTab === 'history' && <HistoryPanel agent={agent} />}
    </div>
  )
}
