import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { getDb, getUnifiedApiKey } from '../db/index.js';
import type { Agent, AgentSession, AgentMessage, Platform } from '@hydra/shared/types.js';

export const agentsRouter = Router();

// List all agents
agentsRouter.get('/', (_req: Request, res: Response) => {
  const db = getDb();
  const agents = db.prepare(`
    SELECT id, name, description, model_id as modelId, platform,
           system_prompt as systemPrompt, temperature, max_tokens as maxTokens,
           tools_json as toolsJson, enabled,
           created_at as createdAt, updated_at as updatedAt
    FROM agents ORDER BY updated_at DESC
  `).all() as Agent[];
  res.json({ agents });
});

// Get single agent
agentsRouter.get('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const agent = db.prepare(`
    SELECT id, name, description, model_id as modelId, platform,
           system_prompt as systemPrompt, temperature, max_tokens as maxTokens,
           tools_json as toolsJson, enabled,
           created_at as createdAt, updated_at as updatedAt
    FROM agents WHERE id = ?
  `).get(req.params.id) as Agent | undefined;
  if (!agent) {
    res.status(404).json({ error: { message: 'Agent not found', type: 'not_found' } });
    return;
  }
  res.json({ agent });
});

// Create agent
const createSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional().default(''),
  modelId: z.string().optional(),
  platform: z.string().optional(),
  systemPrompt: z.string().max(10000).optional().default(''),
  temperature: z.number().min(0).max(2).optional().default(0.7),
  maxTokens: z.number().int().min(1).max(1000000).optional().default(4096),
  toolsJson: z.string().optional().default('[]'),
});

agentsRouter.post('/', (req: Request, res: Response) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    const detail = parsed.error.errors.map(e => e.message).slice(0, 3).join(', ');
    res.status(400).json({ error: { message: `Invalid agent: ${detail}`, type: 'invalid_request_error' } });
    return;
  }
  const { name, description, modelId, platform, systemPrompt, temperature, maxTokens, toolsJson } = parsed.data;
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO agents (name, description, model_id, platform, system_prompt, temperature, max_tokens, tools_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, description, modelId || null, platform || null, systemPrompt, temperature, maxTokens, toolsJson);

  const agent = db.prepare(`
    SELECT id, name, description, model_id as modelId, platform,
           system_prompt as systemPrompt, temperature, max_tokens as maxTokens,
           tools_json as toolsJson, enabled,
           created_at as createdAt, updated_at as updatedAt
    FROM agents WHERE id = ?
  `).get(result.lastInsertRowid) as Agent;
  res.status(201).json({ agent });
});

// Update agent
const updateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  modelId: z.string().optional(),
  platform: z.string().optional(),
  systemPrompt: z.string().max(10000).optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().min(1).max(1000000).optional(),
  toolsJson: z.string().optional(),
  enabled: z.boolean().optional(),
});

agentsRouter.put('/:id', (req: Request, res: Response) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    const detail = parsed.error.errors.map(e => e.message).slice(0, 3).join(', ');
    res.status(400).json({ error: { message: `Invalid update: ${detail}`, type: 'invalid_request_error' } });
    return;
  }
  const db = getDb();
  const existing = db.prepare('SELECT id FROM agents WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: { message: 'Agent not found', type: 'not_found' } });
    return;
  }

  const fields: string[] = [];
  const values: any[] = [];
  const data = parsed.data;
  if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
  if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }
  if (data.modelId !== undefined) { fields.push('model_id = ?'); values.push(data.modelId || null); }
  if (data.platform !== undefined) { fields.push('platform = ?'); values.push(data.platform || null); }
  if (data.systemPrompt !== undefined) { fields.push('system_prompt = ?'); values.push(data.systemPrompt); }
  if (data.temperature !== undefined) { fields.push('temperature = ?'); values.push(data.temperature); }
  if (data.maxTokens !== undefined) { fields.push('max_tokens = ?'); values.push(data.maxTokens); }
  if (data.toolsJson !== undefined) { fields.push('tools_json = ?'); values.push(data.toolsJson); }
  if (data.enabled !== undefined) { fields.push('enabled = ?'); values.push(data.enabled ? 1 : 0); }

  if (fields.length === 0) {
    res.status(400).json({ error: { message: 'No fields to update', type: 'invalid_request_error' } });
    return;
  }

  fields.push("updated_at = datetime('now')");
  db.prepare(`UPDATE agents SET ${fields.join(', ')} WHERE id = ?`).run(...values, req.params.id);

  const agent = db.prepare(`
    SELECT id, name, description, model_id as modelId, platform,
           system_prompt as systemPrompt, temperature, max_tokens as maxTokens,
           tools_json as toolsJson, enabled,
           created_at as createdAt, updated_at as updatedAt
    FROM agents WHERE id = ?
  `).get(req.params.id) as Agent;
  res.json({ agent });
});

// Delete agent
agentsRouter.delete('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM agents WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: { message: 'Agent not found', type: 'not_found' } });
    return;
  }
  res.json({ deleted: true });
});

// List sessions for an agent
agentsRouter.get('/:id/sessions', (req: Request, res: Response) => {
  const db = getDb();
  const sessions = db.prepare(`
    SELECT id, agent_id as agentId, name, created_at as createdAt, updated_at as updatedAt
    FROM agent_sessions WHERE agent_id = ?
    ORDER BY updated_at DESC
  `).all(req.params.id) as AgentSession[];
  res.json({ sessions });
});

// Get a session with messages
agentsRouter.get('/:id/sessions/:sessionId', (req: Request, res: Response) => {
  const db = getDb();
  const session = db.prepare(`
    SELECT id, agent_id as agentId, name, created_at as createdAt, updated_at as updatedAt
    FROM agent_sessions WHERE id = ? AND agent_id = ?
  `).get(req.params.sessionId, req.params.id) as AgentSession | undefined;
  if (!session) {
    res.status(404).json({ error: { message: 'Session not found', type: 'not_found' } });
    return;
  }
  const messages = db.prepare(`
    SELECT id, session_id as sessionId, role, content,
           tool_calls_json as toolCallsJson, tool_call_id as toolCallId, name,
           tokens_used as tokensUsed, latency_ms as latencyMs,
           model_used as modelUsed, platform_used as platformUsed,
           created_at as createdAt
    FROM agent_messages WHERE session_id = ?
    ORDER BY id ASC
  `).all(req.params.sessionId) as AgentMessage[];
  res.json({ session, messages });
});

// Delete a session
agentsRouter.delete('/:id/sessions/:sessionId', (req: Request, res: Response) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM agent_sessions WHERE id = ? AND agent_id = ?')
    .run(req.params.sessionId, req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: { message: 'Session not found', type: 'not_found' } });
    return;
  }
  res.json({ deleted: true });
});

// Run agent (send message and get response)
const runSchema = z.object({
  message: z.string().min(1).max(100000),
  sessionId: z.number().int().optional(),
});

agentsRouter.post('/:id/run', async (req: Request, res: Response) => {
  const parsed = runSchema.safeParse(req.body);
  if (!parsed.success) {
    const detail = parsed.error.errors.map(e => e.message).slice(0, 3).join(', ');
    res.status(400).json({ error: { message: `Invalid run request: ${detail}`, type: 'invalid_request_error' } });
    return;
  }

  const db = getDb();
  const agent = db.prepare(`
    SELECT id, name, model_id as modelId, platform,
           system_prompt as systemPrompt, temperature, max_tokens as maxTokens
    FROM agents WHERE id = ?
  `).get(req.params.id) as any;
  if (!agent) {
    res.status(404).json({ error: { message: 'Agent not found', type: 'not_found' } });
    return;
  }

  // Create or reuse session
  let session: AgentSession;
  if (parsed.data.sessionId) {
    const existing = db.prepare(`
      SELECT id, agent_id as agentId, name, created_at as createdAt, updated_at as updatedAt
      FROM agent_sessions WHERE id = ? AND agent_id = ?
    `).get(parsed.data.sessionId, req.params.id) as AgentSession | undefined;
    if (!existing) {
      res.status(404).json({ error: { message: 'Session not found', type: 'not_found' } });
      return;
    }
    session = existing;
  } else {
    const result = db.prepare(`
      INSERT INTO agent_sessions (agent_id, name) VALUES (?, ?)
    `).run(req.params.id, `Session ${new Date().toISOString()}`);
    session = db.prepare(`
      SELECT id, agent_id as agentId, name, created_at as createdAt, updated_at as updatedAt
      FROM agent_sessions WHERE id = ?
    `).get(result.lastInsertRowid) as AgentSession;
  }

  // Save user message
  const userMsgResult = db.prepare(`
    INSERT INTO agent_messages (session_id, role, content) VALUES (?, 'user', ?)
  `).run(session.id, parsed.data.message);
  const userMessage = db.prepare(`
    SELECT id, session_id as sessionId, role, content,
           tool_calls_json as toolCallsJson, tool_call_id as toolCallId, name,
           tokens_used as tokensUsed, latency_ms as latencyMs,
           model_used as modelUsed, platform_used as platformUsed,
           created_at as createdAt
    FROM agent_messages WHERE id = ?
  `).get(userMsgResult.lastInsertRowid) as AgentMessage;

  // Build message history for the LLM call
  const history = db.prepare(`
    SELECT role, content FROM agent_messages WHERE session_id = ? ORDER BY id ASC
  `).all(session.id) as { role: string; content: string }[];

  // Make LLM call via internal HTTP
  const messages = [];
  if (agent.systemPrompt) {
    messages.push({ role: 'system', content: agent.systemPrompt });
  }
  for (const h of history) {
    messages.push({ role: h.role, content: h.content });
  }

  const startTime = Date.now();
  try {
    const baseUrl = process.env.PORT || 3001;
    const response = await fetch(`http://127.0.0.1:${baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getUnifiedApiKey()}`,
      },
      body: JSON.stringify({
        model: agent.modelId || 'auto',
        messages,
        temperature: agent.temperature,
        max_tokens: agent.maxTokens,
        stream: false,
      }),
    });

    const latencyMs = Date.now() - startTime;

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`LLM call failed (${response.status}): ${errorBody}`);
    }

    const result = await response.json() as any;
    const assistantContent = result.choices?.[0]?.message?.content || '';
    const tokensUsed = result.usage?.total_tokens || 0;
    const modelUsed = result.model || agent.modelId || 'auto';
    const platformUsed = result._platform || agent.platform || 'unknown';

    // Save assistant message
    const assistantMsgResult = db.prepare(`
      INSERT INTO agent_messages (session_id, role, content, tokens_used, latency_ms, model_used, platform_used)
      VALUES (?, 'assistant', ?, ?, ?, ?, ?)
    `).run(session.id, assistantContent, tokensUsed, latencyMs, modelUsed, platformUsed);

    // Update session timestamp
    db.prepare("UPDATE agent_sessions SET updated_at = datetime('now') WHERE id = ?").run(session.id);

    const assistantMessage = db.prepare(`
      SELECT id, session_id as sessionId, role, content,
             tool_calls_json as toolCallsJson, tool_call_id as toolCallId, name,
             tokens_used as tokensUsed, latency_ms as latencyMs,
             model_used as modelUsed, platform_used as platformUsed,
             created_at as createdAt
      FROM agent_messages WHERE id = ?
    `).get(assistantMsgResult.lastInsertRowid) as AgentMessage;

    res.json({ session, userMessage, assistantMessage });
  } catch (error: any) {
    // Save error as assistant message
    const errorMsg = error?.message || 'Unknown error';
    db.prepare(`
      INSERT INTO agent_messages (session_id, role, content) VALUES (?, 'assistant', ?)
    `).run(session.id, `[Error] ${errorMsg}`);
    db.prepare("UPDATE agent_sessions SET updated_at = datetime('now') WHERE id = ?").run(session.id);

    res.status(500).json({ error: { message: errorMsg, type: 'agent_run_error' } });
  }
});
