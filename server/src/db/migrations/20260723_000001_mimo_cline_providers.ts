import type { Db } from '../types.js';

/**
 * V28: Add MiMo AI (Xiaomi) and Cline AI providers with their models.
 *
 * MiMo AI (Xiaomi) — OpenAI-compatible (api.xiaomimimo.com/v1). Free tier
 * available with API key from mimo.xiaomi.com.
 *
 * Cline AI — OpenAI-compatible (api.cline.bot/api/v1). VS Code extension
 * provider with ClaudeX models. Free tier with API key from cline.bot.
 */
export function up(db: Db): void {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO models (platform, model_id, display_name, intelligence_rank, speed_rank, size_label,
      rpm_limit, rpd_limit, tpm_limit, tpd_limit, monthly_token_budget, context_window,
      enabled, supports_vision, supports_tools)
    VALUES (?, ?, ?, ?, ?, 'User', ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);

  // ─── MiMo AI (Xiaomi) models ──────────────────────────────────────────
  // Each tuple: (model_id, display_name, intel_rank, speed_rank,
  //   rpm, rpd, tpm, tpd, budget, context_window, supports_vision, supports_tools)

  const mimoModels: Array<[string, string, number, number, number | null, number | null, number | null, number | null, string, number, number, number]> = [
    ['mimo-v2.5-pro', 'MiMo V2.5 Pro', 12, 8, 40, null, null, null, '~3M (credits)', 131072, 0, 1],
    ['mimo-v2.5', 'MiMo V2.5', 14, 8, 40, null, null, null, '~3M (credits)', 131072, 0, 1],
    ['mimo-v2-pro', 'MiMo V2 Pro', 16, 7, 40, null, null, null, '~3M (credits)', 65536, 0, 1],
    ['mimo-v2-flash', 'MiMo V2 Flash', 20, 8, 40, null, null, null, '~3M (credits)', 32768, 0, 1],
    ['mimo-v2-omni', 'MiMo V2 Omni', 12, 8, 40, null, null, null, '~3M (credits)', 131072, 1, 1],
  ];

  for (const [modelId, displayName, intelRank, speedRank, rpm, rpd, tpm, tpd, budget, contextWindow, vision, tools] of mimoModels) {
    insert.run('mimo', modelId, displayName, intelRank, speedRank, rpm, rpd, tpm, tpd, budget, contextWindow, vision, tools);
  }

  // ─── Cline AI models ──────────────────────────────────────────────────
  const clineModels: Array<[string, string, number, number, number | null, number | null, number | null, number | null, string, number, number, number]> = [
    ['cline/claudex-3-72k-2048k', 'ClaudeX 3 72K (2048K)', 3, 9, 40, null, null, null, '~3M (credits)', 2048000, 1, 1],
    ['cline/claudex-3-72k', 'ClaudeX 3 72K', 3, 9, 40, null, null, null, '~3M (credits)', 200000, 1, 1],
    ['cline/claudex-3-64k', 'ClaudeX 3 64K', 4, 8, 40, null, null, null, '~3M (credits)', 200000, 1, 1],
    ['cline/claudex-2.5-32k', 'ClaudeX 2.5 32K', 8, 7, 40, null, null, null, '~3M (credits)', 200000, 1, 1],
  ];

  for (const [modelId, displayName, intelRank, speedRank, rpm, rpd, tpm, tpd, budget, contextWindow, vision, tools] of clineModels) {
    insert.run('cline', modelId, displayName, intelRank, speedRank, rpm, rpd, tpm, tpd, budget, contextWindow, vision, tools);
  }
}

export function down(db: Db): void {
  db.prepare(`DELETE FROM models WHERE platform = 'mimo'`).run();
  db.prepare(`DELETE FROM models WHERE platform = 'cline'`).run();
}
