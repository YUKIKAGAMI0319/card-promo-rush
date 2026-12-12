/**
 * Triggers the weekly Taiwan bank promo & MGM referral sync automation
 * via Antigravity's official HTTP+JSON ConversationService API,
 * bypassing the gRPC "error reading server preface" bug in `agentapi` on Windows.
 */

const FALLBACK_PROJECT_ID = '4de69f6b-2ff3-485e-842f-455242290f75';

const PROMPT_TEXT =
  '請讀取並嚴格依照 e:\\AI\\card\\docs\\WEEKLY_SYNC_RUNBOOK.md 的全部步驟，執行台灣全銀行信用卡搶登錄（符碼記憶與 pokem.tw 交叉比對）與推薦人（MGM）活動每週同步更新、驗證、推送至 GitHub main 並封存舊執行對話。';

async function main() {
  const lsAddress = process.env.ANTIGRAVITY_LS_ADDRESS;
  const csrfToken = process.env.ANTIGRAVITY_CSRF_TOKEN;
  const projectId = process.env.ANTIGRAVITY_PROJECT_ID || FALLBACK_PROJECT_ID;

  if (!lsAddress || !csrfToken) {
    console.error(
      'FAIL: 缺少 ANTIGRAVITY_LS_ADDRESS 或 ANTIGRAVITY_CSRF_TOKEN 環境變數，無法呼叫 ConversationService。'
    );
    process.exit(1);
  }

  const url = `http://${lsAddress}/product.v1.ConversationService/CreateConversation`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Connect-Protocol-Version': '1',
      'x-antigravity-csrf-token': csrfToken,
    },
    body: JSON.stringify({
      projectId,
      title: '台灣信用卡搶登錄自動化更新',
      tags: ['automation'],
      prompt: [{ text: PROMPT_TEXT }],
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    console.error(`FAIL: CreateConversation 失敗 (HTTP ${res.status}): ${body}`);
    process.exit(1);
  }

  const data = (await res.json()) as { conversation?: { id?: string } };
  const convId = data.conversation?.id ?? 'unknown';
  console.log(
    `PASS: 已透過 HTTP ConversationService 成功啟動每週自動化更新對話 (${convId})`
  );
}

main().catch((err) => {
  console.error('FAIL:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
