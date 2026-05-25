import { getAdapter, broadcastCriticalFailure } from '../adapters/adapterFactory';

/**
 * WebhookService: The Enterprise Messenger.
 * Centralizes the broadcasting of mission events to external ecosystems.
 */
class WebhookService {
  /**
   * Broadcasts a finalized mission summary.
   */
  async broadcastMissionFinalized(executionData) {
    console.log(`[WebhookService] Initiating broadast for mission: ${executionData.id}`);
    
    // Broadcast to Slack
    try {
      const slackAdapter = getAdapter('slack');
      if (slackAdapter && slackAdapter.publishResults) {
        await slackAdapter.publishResults(executionData);
      }
    } catch (err) {
      console.error("[WebhookService] Slack broadcast failed:", err);
    }
    
    // Future: Add Microsoft Teams, Discord, etc.
  }

  /**
   * Broadcasts a real-time AI Healing success event.
   */
  async broadcastHealEvent(healData) {
    console.log(`[WebhookService] Broadcasting Heal Event: ${healData.testName}`);
    
    try {
      const slackAdapter = getAdapter('slack');
      if (slackAdapter && slackAdapter.publishHealEvent) {
        await slackAdapter.publishHealEvent(healData);
      }
    } catch (err) {
      console.error("[WebhookService] Slack Heal broadcast failed:", err);
    }
  }

  /**
   * Broadcasts an Optical Drift alert.
   */
  async broadcastVisualDrift(unitName, driftReasoning) {
    // Implement specialized high-priority visual alert
    console.log(`[WebhookService] OPTICAL ALERT: ${unitName} - ${driftReasoning}`);
  }

  /**
   * Broadcasts a high-priority critical failure event.
   */
  async broadcastCriticalFailure(failureData) {
    console.log(`[WebhookService] Initiating critical broadcast for: ${failureData.testName}`);
    try {
      await broadcastCriticalFailure(failureData);
    } catch (err) {
      console.error("[WebhookService] Critical broadcast failed:", err);
    }
  }
}

export const webhookService = new WebhookService();
