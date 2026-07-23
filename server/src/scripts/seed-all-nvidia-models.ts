import path from 'path';
import fs from 'fs';
import { initDb, getDb } from '../db/index.js';

const ALL_NVIDIA_CHAT_MODELS = [
  { id: '01-ai/yi-large', name: 'Yi Large', rank: 15, size: 'Large', ctx: 32768 },
  { id: 'abacusai/dracarys-llama-3.1-70b-instruct', name: 'Dracarys Llama 3.1 70B', rank: 25, size: 'Large', ctx: 131072 },
  { id: 'adept/fuyu-8b', name: 'Fuyu 8B', rank: 40, size: 'Medium', ctx: 8192, vision: true },
  { id: 'ai21labs/jamba-1.5-large-instruct', name: 'Jamba 1.5 Large', rank: 20, size: 'Large', ctx: 256000 },
  { id: 'aisingapore/sea-lion-7b-instruct', name: 'SEA-LION 7B', rank: 45, size: 'Small', ctx: 8192 },
  { id: 'bigcode/starcoder2-15b', name: 'StarCoder2 15B', rank: 35, size: 'Medium', ctx: 16384, tools: true },
  { id: 'bytedance/seed-oss-36b-instruct', name: 'Seed OSS 36B', rank: 30, size: 'Medium', ctx: 32768 },
  { id: 'databricks/dbrx-instruct', name: 'DBRX Instruct', rank: 25, size: 'Large', ctx: 32768, tools: true },
  { id: 'deepseek-ai/deepseek-coder-6.7b-instruct', name: 'DeepSeek Coder 6.7B', rank: 35, size: 'Small', ctx: 16384, tools: true },
  { id: 'deepseek-ai/deepseek-v4-flash', name: 'DeepSeek V4 Flash', rank: 4, size: 'Frontier', ctx: 131072, tools: true },
  { id: 'deepseek-ai/deepseek-v4-pro', name: 'DeepSeek V4 Pro', rank: 1, size: 'Frontier', ctx: 131072, tools: true },
  { id: 'google/codegemma-1.1-7b', name: 'CodeGemma 1.1 7B', rank: 40, size: 'Small', ctx: 8192 },
  { id: 'google/codegemma-7b', name: 'CodeGemma 7B', rank: 42, size: 'Small', ctx: 8192 },
  { id: 'google/diffusiongemma-26b-a4b-it', name: 'DiffusionGemma 26B', rank: 30, size: 'Medium', ctx: 8192 },
  { id: 'google/gemma-2-2b-it', name: 'Gemma 2 2B', rank: 50, size: 'Small', ctx: 8192 },
  { id: 'google/gemma-2b', name: 'Gemma 2B', rank: 52, size: 'Small', ctx: 8192 },
  { id: 'google/gemma-3-12b-it', name: 'Gemma 3 12B', rank: 28, size: 'Medium', ctx: 131072, vision: true, tools: true },
  { id: 'google/gemma-3-4b-it', name: 'Gemma 3 4B', rank: 45, size: 'Small', ctx: 131072, vision: true, tools: true },
  { id: 'google/gemma-3n-e2b-it', name: 'Gemma 3n E2B', rank: 50, size: 'Small', ctx: 32768 },
  { id: 'google/gemma-3n-e4b-it', name: 'Gemma 3n E4B', rank: 48, size: 'Small', ctx: 32768 },
  { id: 'google/gemma-4-31b-it', name: 'Gemma 4 31B', rank: 20, size: 'Medium', ctx: 262144, vision: true, tools: true },
  { id: 'google/recurrentgemma-2b', name: 'RecurrentGemma 2B', rank: 55, size: 'Small', ctx: 8192 },
  { id: 'ibm/granite-3.0-3b-a800m-instruct', name: 'Granite 3.0 3B', rank: 50, size: 'Small', ctx: 8192 },
  { id: 'ibm/granite-3.0-8b-instruct', name: 'Granite 3.0 8B', rank: 40, size: 'Small', ctx: 8192 },
  { id: 'ibm/granite-34b-code-instruct', name: 'Granite 34B Code', rank: 30, size: 'Medium', ctx: 16384, tools: true },
  { id: 'ibm/granite-8b-code-instruct', name: 'Granite 8B Code', rank: 42, size: 'Small', ctx: 16384, tools: true },
  { id: 'meta/codellama-70b', name: 'CodeLlama 70B', rank: 25, size: 'Large', ctx: 16384 },
  { id: 'meta/llama-3.1-70b-instruct', name: 'Llama 3.1 70B', rank: 11, size: 'Large', ctx: 131072, tools: true },
  { id: 'meta/llama-3.1-8b-instruct', name: 'Llama 3.1 8B', rank: 35, size: 'Small', ctx: 131072, tools: true },
  { id: 'meta/llama-3.2-11b-vision-instruct', name: 'Llama 3.2 11B Vision', rank: 30, size: 'Medium', ctx: 131072, vision: true },
  { id: 'meta/llama-3.2-1b-instruct', name: 'Llama 3.2 1B', rank: 60, size: 'Small', ctx: 131072 },
  { id: 'meta/llama-3.2-3b-instruct', name: 'Llama 3.2 3B', rank: 50, size: 'Small', ctx: 131072 },
  { id: 'meta/llama-3.2-90b-vision-instruct', name: 'Llama 3.2 90B Vision', rank: 15, size: 'Large', ctx: 131072, vision: true, tools: true },
  { id: 'meta/llama-3.3-70b-instruct', name: 'Llama 3.3 70B', rank: 12, size: 'Large', ctx: 131072, tools: true },
  { id: 'meta/llama-4-maverick-17b-128e-instruct', name: 'Llama 4 Maverick', rank: 7, size: 'Large', ctx: 131072, vision: true, tools: true },
  { id: 'meta/llama2-70b', name: 'Llama 2 70B', rank: 40, size: 'Large', ctx: 4096 },
  { id: 'microsoft/phi-3-vision-128k-instruct', name: 'Phi-3 Vision 128K', rank: 35, size: 'Medium', ctx: 128000, vision: true },
  { id: 'microsoft/phi-3.5-moe-instruct', name: 'Phi-3.5 MoE', rank: 25, size: 'Medium', ctx: 128000 },
  { id: 'minimaxai/minimax-m2.7', name: 'MiniMax M2.7', rank: 3, size: 'Frontier', ctx: 196608, tools: true },
  { id: 'minimaxai/minimax-m3', name: 'MiniMax M3', rank: 2, size: 'Frontier', ctx: 200000, tools: true },
  { id: 'mistralai/codestral-22b-instruct-v0.1', name: 'Codestral 22B', rank: 25, size: 'Medium', ctx: 32768, tools: true },
  { id: 'mistralai/ministral-14b-instruct-2512', name: 'Ministral 14B', rank: 30, size: 'Medium', ctx: 131072 },
  { id: 'mistralai/mistral-7b-instruct-v0.3', name: 'Mistral 7B v0.3', rank: 40, size: 'Small', ctx: 32768, tools: true },
  { id: 'mistralai/mistral-large', name: 'Mistral Large', rank: 15, size: 'Large', ctx: 128000, tools: true },
  { id: 'mistralai/mistral-large-2-instruct', name: 'Mistral Large 2', rank: 10, size: 'Large', ctx: 128000, tools: true },
  { id: 'mistralai/mistral-large-3-675b-instruct-2512', name: 'Mistral Large 3 675B', rank: 9, size: 'Frontier', ctx: 131072, tools: true },
  { id: 'mistralai/mistral-medium-3.5-128b', name: 'Mistral Medium 3.5 128B', rank: 12, size: 'Large', ctx: 128000, tools: true },
  { id: 'mistralai/mistral-nemotron', name: 'Mistral Nemotron', rank: 20, size: 'Medium', ctx: 128000 },
  { id: 'mistralai/mistral-small-4-119b-2603', name: 'Mistral Small 4 119B', rank: 18, size: 'Large', ctx: 131072, tools: true },
  { id: 'mistralai/mixtral-8x22b-v0.1', name: 'Mixtral 8x22B', rank: 20, size: 'Large', ctx: 65536, tools: true },
  { id: 'mistralai/mixtral-8x7b-instruct-v0.1', name: 'Mixtral 8x7B', rank: 35, size: 'Medium', ctx: 32768 },
  { id: 'moonshotai/kimi-k2.6', name: 'Kimi K2.6', rank: 6, size: 'Frontier', ctx: 131072, tools: true },
  { id: 'nv-mistralai/mistral-nemo-12b-instruct', name: 'Mistral Nemo 12B', rank: 32, size: 'Medium', ctx: 128000 },
  { id: 'nvidia/cosmos-reason2-8b', name: 'Cosmos Reason2 8B', rank: 35, size: 'Medium', ctx: 32768, vision: true },
  { id: 'nvidia/llama-3.1-nemotron-51b-instruct', name: 'Nemotron 51B', rank: 25, size: 'Medium', ctx: 131072, tools: true },
  { id: 'nvidia/llama-3.1-nemotron-70b-instruct', name: 'Nemotron 70B', rank: 15, size: 'Large', ctx: 131072, tools: true },
  { id: 'nvidia/llama-3.1-nemotron-nano-8b-v1', name: 'Nemotron Nano 8B', rank: 40, size: 'Small', ctx: 128000 },
  { id: 'nvidia/llama-3.1-nemotron-nano-vl-8b-v1', name: 'Nemotron Nano VL 8B', rank: 38, size: 'Small', ctx: 128000, vision: true },
  { id: 'nvidia/llama-3.1-nemotron-ultra-253b-v1', name: 'Nemotron Ultra 253B', rank: 8, size: 'Frontier', ctx: 131072, tools: true },
  { id: 'nvidia/llama-3.3-nemotron-super-49b-v1', name: 'Nemotron Super 49B v1', rank: 20, size: 'Medium', ctx: 131072, tools: true },
  { id: 'nvidia/llama-3.3-nemotron-super-49b-v1.5', name: 'Nemotron Super 49B v1.5', rank: 18, size: 'Medium', ctx: 131072, tools: true },
  { id: 'nvidia/llama3-chatqa-1.5-70b', name: 'ChatQA 1.5 70B', rank: 25, size: 'Large', ctx: 128000 },
  { id: 'nvidia/mistral-nemo-minitron-8b-8k-instruct', name: 'Nemo Minitron 8B', rank: 45, size: 'Small', ctx: 8192 },
  { id: 'nvidia/nemotron-3-nano-30b-a3b', name: 'Nemotron 3 Nano 30B', rank: 8, size: 'Medium', ctx: 262144 },
  { id: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning', name: 'Nemotron 3 Nano Omni 30B', rank: 14, size: 'Medium', ctx: 262144, vision: true, tools: true },
  { id: 'nvidia/nemotron-3-super-120b-a12b', name: 'Nemotron 3 Super 120B', rank: 2, size: 'Frontier', ctx: 262144, tools: true },
  { id: 'nvidia/nemotron-3-ultra-550b-a55b', name: 'Nemotron 3 Ultra 550B', rank: 5, size: 'Frontier', ctx: 1000000, tools: true },
  { id: 'nvidia/nemotron-4-340b-instruct', name: 'Nemotron 4 340B', rank: 10, size: 'Large', ctx: 4096, tools: true },
  { id: 'nvidia/nemotron-mini-4b-instruct', name: 'Nemotron Mini 4B', rank: 50, size: 'Small', ctx: 4096 },
  { id: 'nvidia/nemotron-nano-12b-v2-vl', name: 'Nemotron Nano 12B VL', rank: 30, size: 'Medium', ctx: 128000, vision: true, tools: true },
  { id: 'nvidia/nemotron-nano-3-30b-a3b', name: 'Nemotron Nano 3 30B', rank: 22, size: 'Medium', ctx: 128000 },
  { id: 'nvidia/nvidia-nemotron-nano-9b-v2', name: 'Nemotron Nano 9B v2', rank: 35, size: 'Small', ctx: 128000 },
  { id: 'nvidia/neva-22b', name: 'Neva 22B', rank: 35, size: 'Medium', ctx: 8192, vision: true },
  { id: 'nvidia/riva-translate-4b-instruct', name: 'Riva Translate 4B', rank: 45, size: 'Small', ctx: 8192 },
  { id: 'nvidia/riva-translate-4b-instruct-v1.1', name: 'Riva Translate 4B v1.1', rank: 44, size: 'Small', ctx: 8192 },
  { id: 'nvidia/vila', name: 'VILA', rank: 35, size: 'Medium', ctx: 8192, vision: true },
  { id: 'openai/gpt-oss-120b', name: 'GPT-OSS 120B', rank: 10, size: 'Large', ctx: 131072, tools: true },
  { id: 'openai/gpt-oss-20b', name: 'GPT-OSS 20B', rank: 25, size: 'Medium', ctx: 131072, tools: true },
  { id: 'poolside/laguna-xs-2.1', name: 'Laguna XS 2.1', rank: 30, size: 'Small', ctx: 32768 },
  { id: 'qwen/qwen3-coder-480b-a35b-instruct', name: 'Qwen3-Coder 480B', rank: 10, size: 'Frontier', ctx: 262144, tools: true },
  { id: 'qwen/qwen3-next-80b-a3b-instruct', name: 'Qwen3 Next 80B', rank: 12, size: 'Large', ctx: 131072, tools: true },
  { id: 'qwen/qwen3.5-397b-a17b', name: 'Qwen3.5 397B', rank: 8, size: 'Frontier', ctx: 262144, tools: true },
  { id: 'sarvamai/sarvam-m', name: 'Sarvam M', rank: 45, size: 'Small', ctx: 8192 },
  { id: 'stepfun-ai/step-3.5-flash', name: 'Step 3.5 Flash', rank: 20, size: 'Medium', ctx: 128000, tools: true },
  { id: 'stepfun-ai/step-3.7-flash', name: 'Step 3.7 Flash', rank: 15, size: 'Medium', ctx: 128000, tools: true },
  { id: 'thinkingmachines/inkling', name: 'Inkling', rank: 35, size: 'Medium', ctx: 32768 },
  { id: 'upstage/solar-10.7b-instruct', name: 'Solar 10.7B', rank: 35, size: 'Medium', ctx: 4096 },
  { id: 'writer/palmyra-creative-122b', name: 'Palmyra Creative 122B', rank: 20, size: 'Large', ctx: 32768 },
  { id: 'writer/palmyra-fin-70b-32k', name: 'Palmyra Fin 70B', rank: 25, size: 'Large', ctx: 32768 },
  { id: 'writer/palmyra-med-70b', name: 'Palmyra Med 70B', rank: 25, size: 'Large', ctx: 32768 },
  { id: 'writer/palmyra-med-70b-32k', name: 'Palmyra Med 70B 32K', rank: 25, size: 'Large', ctx: 32768 },
  { id: 'z-ai/glm-5.1', name: 'GLM-5.1', rank: 4, size: 'Frontier', ctx: 200000, tools: true },
  { id: 'z-ai/glm-5.2', name: 'GLM-5.2', rank: 3, size: 'Frontier', ctx: 200000, tools: true },
  { id: 'zyphra/zamba2-7b-instruct', name: 'Zamba2 7B', rank: 45, size: 'Small', ctx: 4096 },
];

function seedDb(dbPath: string) {
  if (!fs.existsSync(dbPath)) return;
  initDb(dbPath);
  const db = getDb();

  const profiles = db.prepare('SELECT id FROM profiles').all() as { id: number }[];

  let count = 0;
  for (const m of ALL_NVIDIA_CHAT_MODELS) {
    const existing = db.prepare('SELECT id FROM models WHERE platform = ? AND model_id = ?').get('nvidia', m.id) as { id: number } | undefined;
    
    let modelDbId: number;
    if (existing) {
      modelDbId = existing.id;
      db.prepare(`
        UPDATE models SET 
          display_name = ?, intelligence_rank = ?, speed_rank = 9, size_label = ?, 
          monthly_token_budget = '2.0M/mo', context_window = ?, enabled = 1, 
          supports_vision = ?, supports_tools = ?
        WHERE id = ?
      `).run(m.name, m.rank, m.size, m.ctx, m.vision ? 1 : 0, m.tools ? 1 : 0, modelDbId);
    } else {
      const res = db.prepare(`
        INSERT INTO models (
          platform, model_id, display_name, intelligence_rank, speed_rank, size_label, 
          rpm_limit, rpd_limit, monthly_token_budget, context_window, enabled, supports_vision, supports_tools
        ) VALUES ('nvidia', ?, ?, ?, 9, ?, 40, null, '2.0M/mo', ?, 1, ?, ?)
      `).run(m.id, m.name, m.rank, m.size, m.ctx, m.vision ? 1 : 0, m.tools ? 1 : 0);
      modelDbId = Number(res.lastInsertRowid);
    }

    // Ensure fallback_config exists
    const fb = db.prepare('SELECT id FROM fallback_config WHERE model_db_id = ?').get(modelDbId);
    if (!fb) {
      db.prepare('INSERT INTO fallback_config (model_db_id, priority, enabled) VALUES (?, ?, 1)')
        .run(modelDbId, m.rank);
    }

    // Ensure profile_models exists for all profiles
    for (const p of profiles) {
      const pm = db.prepare('SELECT id FROM profile_models WHERE profile_id = ? AND model_db_id = ?').get(p.id, modelDbId);
      if (!pm) {
        db.prepare('INSERT INTO profile_models (profile_id, model_db_id, priority, enabled) VALUES (?, ?, ?, 1)')
          .run(p.id, modelDbId, m.rank);
      }
    }

    count++;
  }

  console.log(`✅ Seeded ${count} NVIDIA models into ${dbPath} (models, fallback_config, & profile_models)`);
}

// Seed Server DB
seedDb(path.resolve('server/data/hydra.db'));

// Seed Desktop App DB if it exists
const appData = process.env.APPDATA || (process.platform === 'darwin' ? path.join(process.env.HOME || '', 'Library/Application Support') : '');
if (appData) {
  const desktopDbPath = path.join(appData, 'Hydra', 'hydra.db');
  seedDb(desktopDbPath);
}

console.log('\n🎉 ALL NVIDIA models are now enabled and present in all profiles!');
