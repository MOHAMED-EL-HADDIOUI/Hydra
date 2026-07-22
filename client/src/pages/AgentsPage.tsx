import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Bot, Plus, Trash2, Power, PowerOff, MessageSquare, Settings, MoreVertical } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogPopup, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { apiFetch } from '@/lib/api'
import { toast } from '@/lib/toast'
import { useI18n } from '@/i18n'
import type { Agent, AgentCreate } from '../../../shared/types'

function AgentCardSkeleton() {
  return (
    <Card className="rounded-3xl">
      <CardHeader className="pb-3">
        <Skeleton className="h-5 w-32 rounded-lg" />
        <Skeleton className="h-4 w-48 rounded-lg" />
      </CardHeader>
      <CardContent className="pb-3">
        <Skeleton className="h-4 w-24 rounded-lg" />
      </CardContent>
      <CardFooter className="pt-0">
        <Skeleton className="h-8 w-20 rounded-xl" />
      </CardFooter>
    </Card>
  )
}

function NewAgentDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [systemPrompt, setSystemPrompt] = useState('')

  const createMutation = useMutation({
    mutationFn: (data: AgentCreate) => apiFetch<Agent>('/api/agents', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    onSuccess: (agent) => {
      queryClient.invalidateQueries({ queryKey: ['agents'] })
      toast.success(t('agents.created'))
      onOpenChange(false)
      setName('')
      setDescription('')
      setSystemPrompt('')
    },
    meta: { silenceToast: true },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    createMutation.mutate({
      name,
      description,
      systemPrompt,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup maxWidth="max-w-lg">
        <div className="mb-4">
          <DialogTitle>{t('agents.newAgent')}</DialogTitle>
          <DialogDescription>{t('agents.newAgentDesc')}</DialogDescription>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="agent-name">{t('agents.name')}</Label>
            <Input
              id="agent-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('agents.namePlaceholder')}
              className="rounded-xl"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="agent-desc">{t('agents.description')}</Label>
            <Input
              id="agent-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('agents.descriptionPlaceholder')}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="agent-prompt">{t('agents.systemPrompt')}</Label>
            <Textarea
              id="agent-prompt"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder={t('agents.systemPromptPlaceholder')}
              className="rounded-xl min-h-[100px]"
              rows={4}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={!name.trim() || createMutation.isPending} className="rounded-xl">
              {createMutation.isPending ? t('common.creating') : t('agents.create')}
            </Button>
          </div>
        </form>
      </DialogPopup>
    </Dialog>
  )
}

export default function AgentsPage() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [showNewDialog, setShowNewDialog] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: () => apiFetch<{ agents: Agent[] }>('/api/agents'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/api/agents/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] })
      toast.success(t('agents.deleted'))
    },
    meta: { silenceToast: true },
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: number; enabled: boolean }) =>
      apiFetch(`/api/agents/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ enabled }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] })
    },
    meta: { silenceToast: true },
  })

  const agents = data?.agents ?? []

  return (
    <div>
      <PageHeader
        title={t('agents.title')}
        description={t('agents.description')}
        actions={
          <Button onClick={() => setShowNewDialog(true)} className="rounded-xl">
            <Plus className="size-4 mr-2" />
            {t('agents.newAgent')}
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <AgentCardSkeleton key={i} />
          ))}
        </div>
      ) : agents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="rounded-3xl bg-muted/50 p-6 mb-4">
            <Bot className="size-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-1">{t('agents.noAgents')}</h3>
          <p className="text-sm text-muted-foreground mb-4 max-w-sm">{t('agents.noAgentsDesc')}</p>
          <Button onClick={() => setShowNewDialog(true)} className="rounded-xl">
            <Plus className="size-4 mr-2" />
            {t('agents.createFirst')}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent) => (
            <Card
              key={agent.id}
              className="rounded-3xl cursor-pointer hover:bg-accent/50 transition-colors group"
              onClick={() => navigate(`/agents/${agent.id}`)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="rounded-xl bg-primary/10 p-2 shrink-0">
                      <Bot className="size-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-base truncate">{agent.name}</CardTitle>
                      {agent.description && (
                        <CardDescription className="truncate mt-0.5">{agent.description}</CardDescription>
                      )}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="size-8 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleMutation.mutate({ id: agent.id, enabled: !agent.enabled })
                        }}
                      >
                        {agent.enabled ? (
                          <><PowerOff className="size-4 mr-2" /> {t('agents.disable')}</>
                        ) : (
                          <><Power className="size-4 mr-2" /> {t('agents.enable')}</>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation()
                          if (confirm(t('agents.confirmDelete'))) {
                            deleteMutation.mutate(agent.id)
                          }
                        }}
                        className="text-destructive"
                      >
                        <Trash2 className="size-4 mr-2" /> {t('agents.delete')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  {agent.platform && (
                    <span className="rounded-lg bg-muted px-2 py-0.5">{agent.platform}</span>
                  )}
                  {agent.modelId && (
                    <span className="truncate">{agent.modelId}</span>
                  )}
                  {!agent.modelId && (
                    <span className="text-muted-foreground/60">{t('agents.autoModel')}</span>
                  )}
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-xl"
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(`/agents/${agent.id}`)
                    }}
                  >
                    <Settings className="size-3.5 mr-1.5" />
                    {t('agents.configure')}
                  </Button>
                  <Button
                    size="sm"
                    className="rounded-xl"
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(`/agents/${agent.id}?run=true`)
                    }}
                  >
                    <MessageSquare className="size-3.5 mr-1.5" />
                    {t('agents.run')}
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <NewAgentDialog open={showNewDialog} onOpenChange={setShowNewDialog} />
    </div>
  )
}
