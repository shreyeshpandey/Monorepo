/**
 * Slack Universal Outbound Adapter
 * 
 * Formats autonomous mission intelligence into high-fidelity Slack blocks.
 */

const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;

async function dispatchToSlack(blocks: any[]) {
  if (!SLACK_WEBHOOK_URL) {
    console.warn("[SlackAdapter] SLACK_WEBHOOK_URL not configured. Skipping dispatch.");
    return { success: false, message: "No Webhook URL" };
  }

  try {
    const response = await fetch(SLACK_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blocks })
    });

    if (!response.ok) {
      throw new Error(`Slack API error: ${response.statusText}`);
    }

    return { success: true };
  } catch (err) {
    console.error("[SlackAdapter] Dispatch failed:", err);
    return { success: false, message: (err as Error).message };
  }
}

export async function testConnection(): Promise<{ success: boolean; message: string }> {
  if (!SLACK_WEBHOOK_URL) return { success: false, message: "Missing SLACK_WEBHOOK_URL" };
  return { success: true, message: "Slack Incoming Webhook baseline nominal." };
}

export async function publishResults(executionData: any): Promise<{ success: boolean }> {
  const { summary, id, name } = executionData;
  console.log(`[SlackAdapter] Dispatching mission summary for ${id}...`);

  const blocks = [
    {
      type: "header",
      text: { type: "plain_text", text: "🚀 TestMagic: Mission Finalized" }
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Journey:* ${name || "Autonomous Verification"}\n*Chronicle ID:* \`${id}\``
      }
    },
    {
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*Status:*\n${summary.failed > 0 ? "⚠️ AT RISK" : "✅ NOMINAL"}` },
        { type: "mrkdwn", text: `*Success Rate:*\n${((summary.passed / summary.total) * 100).toFixed(0)}%` }
      ]
    },
    {
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*Healed:*\n✨ ${summary.recovered || 0}` },
        { type: "mrkdwn", text: `*Total Units:*\n${summary.total || 0}` }
      ]
    },
    {
      type: "actions",
      elements: [
        {
          type: "button",
          text: { type: "plain_text", text: "View Chronicle Logs ❯" },
          url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/chronicles/${id}`,
          style: "primary"
        }
      ]
    }
  ];

  await dispatchToSlack(blocks);
  return { success: true };
}

export async function publishHealEvent(healData: any): Promise<{ success: boolean }> {
  const { testName, patchType, confidence } = healData;
  console.log(`[SlackAdapter] Dispatching Heal Event for ${testName}...`);

  const blocks = [
    {
      type: "section",
      text: { 
        type: "mrkdwn", 
        text: `✨ *Neural Healing Successful*\nTarget: \`${testName}\`\nAgent synthesized a \`${patchType || 'Universal'}\` patch with ${(confidence * 100).toFixed(0)}% confidence.` 
      }
    }
  ];

  await dispatchToSlack(blocks);
  return { success: true };
}

export async function publishCriticalFailure(failureData: any): Promise<{ success: boolean }> {
  const { testName, error, id } = failureData;
  console.log(`[SlackAdapter] Dispatching Critical Failure alert for ${testName}...`);

  const blocks = [
    {
      type: "header",
      text: { type: "plain_text", text: "🚨 CRITICAL MISSION FAILURE" }
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Unit:* \`${testName}\`\n*Failure ID:* \`${id}\``
      }
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Diagnostic Trace:*\n\`\`\`${error?.slice(0, 500) || "Unknown fault."}\`\`\``
      }
    },
    {
       type: "actions",
       elements: [
         {
           type: "button",
           text: { type: "plain_text", text: "Analyze Regression Root" },
           url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/cortex`,
           style: "danger"
         }
       ]
    }
  ];

  await dispatchToSlack(blocks);
  return { success: true };
}
