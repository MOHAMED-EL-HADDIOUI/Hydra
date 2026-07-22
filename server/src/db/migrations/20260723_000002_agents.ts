import type { Db } from '../types.js';

/**
 * V29: Add agents system — configurable AI agents that use the models
 * routed through Hydra. Each agent has a name, system prompt, model
 * selection, and optional tool definitions. Agents can be run interactively
 * and their sessions/messages are persisted for history.
 */
export function up(db: Db): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS agents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      model_id TEXT,
      platform TEXT,
      system_prompt TEXT DEFAULT '',
      temperature REAL DEFAULT 0.7,
      max_tokens INTEGER DEFAULT 4096,
      tools_json TEXT DEFAULT '[]',
      enabled INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS agent_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agent_id INTEGER NOT NULL,
      name TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS agent_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'tool')),
      content TEXT DEFAULT '',
      tool_calls_json TEXT DEFAULT '[]',
      tool_call_id TEXT,
      name TEXT,
      tokens_used INTEGER DEFAULT 0,
      latency_ms INTEGER DEFAULT 0,
      model_used TEXT,
      platform_used TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (session_id) REFERENCES agent_sessions(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_agent_sessions_agent_id ON agent_sessions(agent_id);
    CREATE INDEX IF NOT EXISTS idx_agent_messages_session_id ON agent_messages(session_id);
  `);
}

export function down(db: Db): void {
  db.exec(`
    DROP TABLE IF EXISTS agent_messages;
    DROP TABLE IF EXISTS agent_sessions;
    DROP TABLE IF EXISTS agents;
  `);
}
