import { runService } from '../../services/run-service';

/**
 * GuardianService: The Proactive Watchtower of TestMagic.
 * Orchestrates periodic "Sovereign Health Checks" to ensure systemic stability.
 */
class GuardianService {
  constructor() {
    this.schedules = [];
    this.isActive = false;
  }

  /**
   * Initializes the Guardian heartbeat.
   */
  start() {
    if (this.isActive) return;
    this.isActive = true;
    console.log("[Guardian] Sovereign Watchtower Online. Heartbeat initialized.");
    
    // Simulate Midnight Sweep every 12 hours (simulation interval)
    this.pulseInterval = setInterval(() => {
      this.triggerHealthCheck();
    }, 12 * 60 * 60 * 1000); 
  }

  /**
   * Triggers a proactive mission across the most critical unit clusters.
   */
  async triggerHealthCheck() {
    console.log("[Guardian] Initiating Proactive Health Check...");
    
    // We utilize the requirement synthesis to cover "Core Stability"
    const requirement = "Verify all critical authentication and mission-critical checkout paths.";
    
    const journey = runService.subscribeToRun(
      'zephyr', 
      'broadcast', 
      [], 
      requirement
    );

    for await (const event of journey) {
      // Proactive missions run silently in the background
      if (event.state === 'critical') {
        console.error(`[Guardian] CRITICAL ANOMALY DETECTED during health check: ${event.failureId}`);
      }
    }

    console.log("[Guardian] Proactive Health Check complete.");
  }

  stop() {
    if (this.pulseInterval) clearInterval(this.pulseInterval);
    this.isActive = false;
  }
}

export const guardianService = new GuardianService();
