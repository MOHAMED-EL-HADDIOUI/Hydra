import type { Db } from '../types.js';

/**
 * V27: Expand NVIDIA NIM catalog to include all free-tier models available
 * via the NVIDIA API. Previously only 9 models were seeded; the full API
 * exposes ~130+ models across chat, embedding, vision, and safety categories.
 *
 * This migration adds all chat-capable models and embedding models so that
 * users who add an NVIDIA key see the full catalog.
 */
export function up(db: Db): void {
  // Insert OR IGNORE so re-running is safe.
  // size_label = 'User' prevents catalog-sync from deleting these models
  // (catalog-sync only removes models where size_label NOT IN ('User','Custom')).
  const insertChat = db.prepare(`
    INSERT OR IGNORE INTO models (platform, model_id, display_name, intelligence_rank, speed_rank, size_label,
      rpm_limit, rpd_limit, tpm_limit, tpd_limit, monthly_token_budget, context_window,
      enabled, supports_vision, supports_tools)
    VALUES (?, ?, ?, ?, ?, 'User', ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);

  const insertEmbed = db.prepare(`
    INSERT OR IGNORE INTO embedding_models (family, platform, model_id, display_name, dimensions, max_input_tokens, priority, enabled, quota_label)
    VALUES (?, ?, ?, ?, ?, ?, 1, 1, ?)
  `);

  // ─── Chat / Instruct models ───────────────────────────────────────────
  // Each tuple: (model_id, display_name, intel_rank, speed_rank, size_label,
  //   rpm, rpd, tpm, tpd, budget, context_window, supports_vision, supports_tools)

  const chatModels: Array<[
      string, string, number, number, string,
      number | null, number | null, number | null, number | null,
      string, number, number, number
    ]> = [
      // ── 01-ai ──
      ['01-ai/yi-large', 'Yi Large', 8, 7, 'Large', 40, null, null, null, '~3M (credits)', 32768, 0, 1],

      // ── AbacusAI ──
      ['abacusai/dracarys-llama-3.1-70b-instruct', 'Dracarys Llama 3.1 70B', 11, 7, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],

      // ── AI21 Labs ──
      ['ai21labs/jamba-1.5-large-instruct', 'Jamba 1.5 Large', 10, 7, 'Large', 40, null, null, null, '~3M (credits)', 256000, 0, 1],

      // ── ByteDance ──
      ['bytedance/seed-oss-36b-instruct', 'Seed OSS 36B', 12, 7, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],

      // ── Databricks ──
      ['databricks/dbrx-instruct', 'DBRX Instruct', 12, 7, 'Large', 40, null, null, null, '~3M (credits)', 32768, 0, 1],

      // ── DeepSeek ──
      ['deepseek-ai/deepseek-coder-6.7b-instruct', 'DeepSeek Coder 6.7B', 18, 8, 'Medium', 40, null, null, null, '~3M (credits)', 32768, 0, 1],
      ['deepseek-ai/deepseek-v4-flash', 'DeepSeek V4 Flash', 4, 9, 'Frontier', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['deepseek-ai/deepseek-v4-pro', 'DeepSeek V4 Pro', 3, 9, 'Frontier', 40, null, null, null, '~3M (credits)', 131072, 0, 1],

      // ── Google Gemma ──
      ['google/gemma-2-2b-it', 'Gemma 2 2B', 28, 3, 'Small', 40, null, null, null, '~3M (credits)', 8192, 0, 1],
      ['google/gemma-2b', 'Gemma 2B', 28, 3, 'Small', 40, null, null, null, '~3M (credits)', 8192, 0, 1],
      ['google/gemma-3-12b-it', 'Gemma 3 12B', 19, 4, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['google/gemma-3-4b-it', 'Gemma 3 4B', 22, 4, 'Small', 40, null, null, null, '~3M (credits)', 32768, 0, 1],
      ['google/gemma-3n-e2b-it', 'Gemma 3n E2B', 22, 4, 'Small', 40, null, null, null, '~3M (credits)', 32768, 0, 1],
      ['google/gemma-3n-e4b-it', 'Gemma 3n E4B', 20, 4, 'Small', 40, null, null, null, '~3M (credits)', 32768, 0, 1],
      ['google/gemma-4-31b-it', 'Gemma 4 31B', 10, 8, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['google/codegemma-1.1-7b', 'CodeGemma 1.1 7B', 20, 5, 'Medium', 40, null, null, null, '~3M (credits)', 8192, 0, 1],
      ['google/codegemma-7b', 'CodeGemma 7B', 20, 5, 'Medium', 40, null, null, null, '~3M (credits)', 8192, 0, 1],

      // ── IBM Granite ──
      ['ibm/granite-3.0-3b-a800m-instruct', 'Granite 3.0 3B', 25, 3, 'Small', 40, null, null, null, '~3M (credits)', 8192, 0, 1],
      ['ibm/granite-3.0-8b-instruct', 'Granite 3.0 8B', 19, 4, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['ibm/granite-34b-code-instruct', 'Granite 34B Code', 14, 6, 'Large', 40, null, null, null, '~3M (credits)', 8192, 0, 1],
      ['ibm/granite-8b-code-instruct', 'Granite 8B Code', 19, 5, 'Medium', 40, null, null, null, '~3M (credits)', 8192, 0, 1],

      // ── Meta Llama ──
      ['meta/llama-3.1-70b-instruct', 'Llama 3.1 70B', 11, 6, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['meta/llama-3.1-8b-instruct', 'Llama 3.1 8B', 22, 5, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['meta/llama-3.2-11b-vision-instruct', 'Llama 3.2 11B Vision', 18, 5, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 1, 1],
      ['meta/llama-3.2-1b-instruct', 'Llama 3.2 1B', 30, 3, 'Small', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['meta/llama-3.2-3b-instruct', 'Llama 3.2 3B', 26, 3, 'Small', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['meta/llama-3.2-90b-vision-instruct', 'Llama 3.2 90B Vision', 6, 7, 'Frontier', 40, null, null, null, '~3M (credits)', 131072, 1, 1],
      ['meta/llama-3.3-70b-instruct', 'Llama 3.3 70B', 11, 6, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['meta/llama-4-maverick-17b-128e-instruct', 'Llama 4 Maverick', 6, 8, 'Large', 40, null, null, null, '~3M (credits)', 131072, 1, 1],
      ['meta/codellama-70b', 'CodeLlama 70B', 11, 6, 'Large', 40, null, null, null, '~3M (credits)', 16384, 0, 1],
      ['meta/llama2-70b', 'Llama 2 70B', 14, 6, 'Large', 40, null, null, null, '~3M (credits)', 4096, 0, 1],

      // ── Microsoft ──
      ['microsoft/phi-3-vision-128k-instruct', 'Phi-3 Vision 128K', 12, 5, 'Large', 40, null, null, null, '~3M (credits)', 131072, 1, 1],
      ['microsoft/phi-3.5-moe-instruct', 'Phi-3.5 MoE', 12, 5, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],

      // ── MiniMax ──
      ['minimaxai/minimax-m2.7', 'MiniMax M2.7', 3, 9, 'Frontier', 40, null, null, null, '~3M (credits)', 196608, 0, 1],
      ['minimaxai/minimax-m3', 'MiniMax M3', 3, 9, 'Frontier', 40, null, null, null, '~3M (credits)', 196608, 0, 1],

      // ── Mistral ──
      ['mistralai/codestral-22b-instruct-v0.1', 'Codestral 22B', 14, 6, 'Large', 40, null, null, null, '~3M (credits)', 32768, 0, 1],
      ['mistralai/ministral-14b-instruct-2512', 'Ministral 14B', 15, 5, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['mistralai/mistral-7b-instruct-v0.3', 'Mistral 7B v0.3', 22, 5, 'Medium', 40, null, null, null, '~3M (credits)', 32768, 0, 1],
      ['mistralai/mistral-large', 'Mistral Large', 7, 8, 'Frontier', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['mistralai/mistral-large-2-instruct', 'Mistral Large 2', 7, 8, 'Frontier', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['mistralai/mistral-large-3-675b-instruct-2512', 'Mistral Large 3 675B', 3, 9, 'Frontier', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['mistralai/mistral-medium-3.5-128b', 'Mistral Medium 3.5 128B', 7, 8, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['mistralai/mistral-nemotron', 'Mistral Nemotron', 10, 7, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['mistralai/mistral-small-4-119b-2603', 'Mistral Small 4 119B', 8, 8, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['mistralai/mixtral-8x22b-v0.1', 'Mixtral 8x22B', 12, 7, 'Large', 40, null, null, null, '~3M (credits)', 65536, 0, 1],
      ['mistralai/mixtral-8x7b-instruct-v0.1', 'Mixtral 8x7B', 16, 5, 'Medium', 40, null, null, null, '~3M (credits)', 32768, 0, 1],

      // ── Moonshot ──
      ['moonshotai/kimi-k2.6', 'Kimi K2.6', 3, 9, 'Frontier', 40, null, null, null, '~3M (credits)', 131072, 0, 1],

      // ── NVIDIA own models ──
      ['nvidia/llama-3.1-nemotron-51b-instruct', 'Nemotron 51B', 10, 7, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['nvidia/llama-3.1-nemotron-70b-instruct', 'Nemotron 70B', 9, 7, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['nvidia/llama-3.1-nemotron-nano-8b-v1', 'Nemotron Nano 8B', 20, 4, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['nvidia/llama-3.1-nemotron-nano-vl-8b-v1', 'Nemotron Nano VL 8B', 20, 4, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 1, 1],
      ['nvidia/llama-3.1-nemotron-ultra-253b-v1', 'Nemotron Ultra 253B', 3, 9, 'Frontier', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['nvidia/llama-3.3-nemotron-super-49b-v1', 'Nemotron Super 49B v1', 10, 7, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['nvidia/llama-3.3-nemotron-super-49b-v1.5', 'Nemotron Super 49B v1.5', 9, 7, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['nvidia/llama3-chatqa-1.5-70b', 'ChatQA 1.5 70B', 11, 6, 'Large', 40, null, null, null, '~3M (credits)', 4096, 0, 1],
      ['nvidia/mistral-nemo-minitron-8b-8k-instruct', 'Nemo Minitron 8B', 20, 4, 'Medium', 40, null, null, null, '~3M (credits)', 8192, 0, 1],
      ['nvidia/nemotron-3-nano-30b-a3b', 'Nemotron 3 Nano 30B', 22, 9, 'Medium', 40, null, null, null, '~3M (credits)', 262144, 0, 1],
      ['nvidia/nemotron-3-nano-omni-30b-a3b-reasoning', 'Nemotron 3 Nano Omni 30B', 18, 7, 'Medium', 40, null, null, null, '~3M (credits)', 262144, 0, 1],
      ['nvidia/nemotron-3-super-120b-a12b', 'Nemotron 3 Super 120B', 6, 8, 'Frontier', 40, null, null, null, '~3M (credits)', 262144, 0, 1],
      ['nvidia/nemotron-3-ultra-550b-a55b', 'Nemotron 3 Ultra 550B', 2, 9, 'Frontier', 40, null, null, null, '~3M (credits)', 262144, 0, 1],
      ['nvidia/nemotron-3-340b-instruct', 'Nemotron 4 340B', 5, 8, 'Frontier', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['nvidia/nemotron-nano-12b-v2-vl', 'Nemotron Nano 12B VL', 16, 5, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 1, 1],
      ['nvidia/nemotron-nano-3-30b-a3b', 'Nemotron Nano 3 30B', 22, 9, 'Medium', 40, null, null, null, '~3M (credits)', 262144, 0, 1],
      ['nvidia/nemotron-mini-4b-instruct', 'Nemotron Mini 4B', 26, 3, 'Small', 40, null, null, null, '~3M (credits)', 8192, 0, 1],
      ['nvidia/nvidia-nemotron-nano-9b-v2', 'Nemotron Nano 9B v2', 18, 5, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 0, 1],

      // ── OpenAI (via NVIDIA) ──
      ['openai/gpt-oss-120b', 'GPT-OSS 120B', 6, 7, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['openai/gpt-oss-20b', 'GPT-OSS 20B', 18, 6, 'Medium', 40, null, null, null, '~3M (credits)', 131072, 0, 1],

      // ── Qwen ──
      ['qwen/qwen3-next-80b-a3b-instruct', 'Qwen3 Next 80B', 8, 8, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['qwen/qwen3.5-397b-a17b', 'Qwen3.5 397B', 3, 9, 'Frontier', 40, null, null, null, '~3M (credits)', 262144, 0, 1],

      // ── SarvamAI ──
      ['sarvamai/sarvam-m', 'Sarvam M', 20, 5, 'Medium', 40, null, null, null, '~3M (credits)', 32768, 0, 1],

      // ── StepFun ──
      ['stepfun-ai/step-3.5-flash', 'Step 3.5 Flash', 10, 3, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['stepfun-ai/step-3.7-flash', 'Step 3.7 Flash', 8, 3, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],

      // ── Writer ──
      ['writer/palmyra-creative-122b', 'Palmyra Creative 122B', 7, 7, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['writer/palmyra-fin-70b-32k', 'Palmyra Fin 70B', 8, 7, 'Large', 40, null, null, null, '~3M (credits)', 32768, 0, 1],
      ['writer/palmyra-med-70b', 'Palmyra Med 70B', 8, 7, 'Large', 40, null, null, null, '~3M (credits)', 131072, 0, 1],
      ['writer/palmyra-med-70b-32k', 'Palmyra Med 70B 32K', 8, 7, 'Large', 40, null, null, null, '~3M (credits)', 32768, 0, 1],

      // ── Z.ai ──
      ['z-ai/glm-5.2', 'GLM-5.2', 4, 9, 'Frontier', 40, null, null, null, '~3M (credits)', 200000, 0, 1],

      // ── Zyphra ──
      ['zyphra/zamba2-7b-instruct', 'Zamba2 7B', 20, 5, 'Medium', 40, null, null, null, '~3M (credits)', 8192, 0, 1],
    ];

    for (const m of chatModels) {
      const [modelId, displayName, intel, speed, , rpm, rpd, tpm, tpd, budget, ctx, vision, tools] = m;
      insertChat.run('nvidia', modelId, displayName, intel, speed,
        rpm, rpd, tpm, tpd, budget, ctx, vision, tools);
    }

    // ─── Embedding models ─────────────────────────────────────────────────
    const embedModels: Array<[string, string, string, number, number, string]> = [
      // [family, model_id, display_name, dimensions, max_input_tokens, quota_label]
      ['llama-nemotron-embed-vl-1b-v2', 'nvidia/llama-nemotron-embed-vl-1b-v2', 'Nemotron Embed VL 1B', 2048, 8192, '~40 rpm'],
      ['llama-nemotron-embed-1b-v2', 'nvidia/llama-nemotron-embed-1b-v2', 'Nemotron Embed 1B', 2048, 8192, '~40 rpm'],
      ['nv-embedqa-e5-v5', 'nvidia/nv-embedqa-e5-v5', 'NV-EmbedQA E5 v5', 1024, 512, '~40 rpm'],
      ['nv-embedqa-mistral-7b-v2', 'nvidia/nv-embedqa-mistral-7b-v2', 'NV-EmbedQA Mistral 7B v2', 4096, 512, '~40 rpm'],
      ['embed-qa-4', 'nvidia/embed-qa-4', 'Embed QA 4', 2048, 512, '~40 rpm'],
      ['nemotron-3-embed-1b', 'nvidia/nemotron-3-embed-1b', 'Nemotron 3 Embed 1B', 2048, 512, '~40 rpm'],
      ['baai-bge-m3', 'baai/bge-m3', 'BGE M3', 8192, 8192, '~40 rpm'],
      ['snowflake-arctic-embed-l', 'snowflake/arctic-embed-l', 'Arctic Embed L', 8192, 512, '~40 rpm'],
    ];

    for (const e of embedModels) {
      const [family, modelId, displayName, dims, maxIn, quota] = e;
      insertEmbed.run(family, 'nvidia', modelId, displayName, dims, maxIn, quota);
    }
}

export function down(db: Db): void {
  // Remove all nvidia models added by this expansion (keep the original 9 from V11)
  const originalModels = [
    'meta/llama-3.1-70b-instruct',
    'meta/llama-3.3-70b-instruct',
    'meta/llama-4-maverick-17b-128e-instruct',
    'deepseek-ai/deepseek-v4-pro',
    'deepseek-ai/deepseek-v4-flash',
    'mistralai/mistral-large-3-675b-instruct-2512',
    'minimaxai/minimax-m2.7',
    'nvidia/nemotron-3-super-120b-a12b',
    'nvidia/nemotron-3-nano-30b-a3b',
  ];

  db.prepare(`
    DELETE FROM models
    WHERE platform = 'nvidia'
      AND model_id NOT IN (${originalModels.map(() => '?').join(',')})
  `).run(...originalModels);

  db.prepare(`DELETE FROM embedding_models WHERE platform = 'nvidia'`).run();
}
