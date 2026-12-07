/**
 * Archives older Antigravity conversations inside the current automation's project,
 * keeping only the 2 most recent runs visible in the sidebar (transcripts are preserved).
 *
 * Uses the local Antigravity ConversationService API via standard environment variables:
 * - ANTIGRAVITY_LS_ADDRESS
 * - ANTIGRAVITY_CSRF_TOKEN
 * - ANTIGRAVITY_PROJECT_ID
 * - ANTIGRAVITY_CONVERSATION_ID
 */

interface ConversationRecord {
  id: string;
  metadata?: {
    projectId?: string;
    createTime?: string;
  };
  annotations?: {
    title?: string;
    archived?: boolean;
    pinned?: boolean;
  };
  state?: {
    summary?: string;
    runState?: string;
    updateTime?: string;
  };
}

const KEEP_RECENT_COUNT = 2;

async function callConversationApi<T>(
  lsAddress: string,
  csrfToken: string,
  method: string,
  body: Record<string, unknown>
): Promise<T> {
  const res = await fetch(
    `http://${lsAddress}/product.v1.ConversationService/${method}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Connect-Protocol-Version': '1',
        'x-antigravity-csrf-token': csrfToken,
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`${method} failed (HTTP ${res.status}): ${text}`);
  }
  return (await res.json()) as T;
}

async function main() {
  const lsAddress = process.env.ANTIGRAVITY_LS_ADDRESS;
  const csrfToken = process.env.ANTIGRAVITY_CSRF_TOKEN;
  const projectId = process.env.ANTIGRAVITY_PROJECT_ID;
  const currentConvId = process.env.ANTIGRAVITY_CONVERSATION_ID;

  if (!lsAddress || !csrfToken) {
    console.log('SKIP: 未偵測到 Antigravity 執行環境變數，略過舊對話封存。');
    return;
  }

  // Safety guard: only archive within a scoped automation project, never across global user chats
  if (!projectId) {
    console.log('SKIP: 缺少 ANTIGRAVITY_PROJECT_ID，為保護一般對話，略過自動封存。');
    return;
  }

  const listRes = await callConversationApi<{ conversations?: ConversationRecord[] }>(
    lsAddress,
    csrfToken,
    'ListConversations',
    {
      projectId,
      pageSize: 50,
      includeArchived: false,
    }
  );

  const conversations = listRes.conversations ?? [];
  if (conversations.length <= KEEP_RECENT_COUNT) {
    console.log(
      `PASS: 目前此自動化專案共有 ${conversations.length} 筆未封存對話（上限保留 ${KEEP_RECENT_COUNT} 筆），無須封存。`
    );
    return;
  }

  // Always preserve pinned conversations and the currently running conversation
  const protectedIds = new Set<string>();
  if (currentConvId) protectedIds.add(currentConvId);
  for (const conv of conversations) {
    if (conv.annotations?.pinned) {
      protectedIds.add(conv.id);
    }
  }

  // Keep the most recent KEEP_RECENT_COUNT non-pinned conversations (ListConversations returns most recently modified first)
  let keptCount = protectedIds.has(currentConvId ?? '') ? 1 : 0;
  const toArchive: ConversationRecord[] = [];

  for (const conv of conversations) {
    if (protectedIds.has(conv.id)) continue;
    if (keptCount < KEEP_RECENT_COUNT) {
      keptCount += 1;
      continue;
    }
    if (conv.state?.runState === 'RUN_STATE_RUNNING') continue;
    toArchive.push(conv);
  }

  let archivedCount = 0;
  for (const conv of toArchive) {
    await callConversationApi(lsAddress, csrfToken, 'UpdateConversation', {
      conversationId: conv.id,
      annotations: { archived: true },
    });
    archivedCount += 1;
  }

  console.log(
    `PASS: 已自動封存 ${archivedCount} 筆較舊的自動化執行對話（保留最近 ${KEEP_RECENT_COUNT} 筆於側邊欄）。`
  );
}

main().catch((err) => {
  console.error('WARN: 自動封存舊對話時發生錯誤：', err instanceof Error ? err.message : err);
  process.exit(1);
});
