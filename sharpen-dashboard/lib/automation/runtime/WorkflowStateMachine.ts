export type WorkflowStage =
  | 'landing' | 'authentication' | 'dashboard' | 'navigation'
  | 'validation' | 'recovery' | 'checkout' | 'payment' 
  | 'confirmation' | 'unknown';

export class WorkflowStateMachine {
  public static inferStage(url: string, pageText: string): WorkflowStage {
    const lowerUrl = url.toLowerCase();
    const lowerText = pageText.toLowerCase();

    if (lowerUrl.includes('login') || lowerUrl.includes('signup') || lowerUrl.includes('auth') || 
        lowerText.includes('sign in to your account') || lowerText.includes('continue with google') ||
        lowerText.includes('email address') || lowerText.includes('password')) {
      return 'authentication';
    }
    if (lowerUrl.includes('dashboard') || lowerUrl.includes('home') || lowerText.includes('welcome back')) {
      return 'dashboard';
    }

    if (lowerUrl.includes('checkout') || lowerUrl.includes('cart')) {
      return 'checkout';
    }

    if (lowerUrl === 'https://app.studysharpen.com/' || lowerUrl.endsWith('.com/')) {
       if (lowerText.includes('get started') || lowerText.includes('sign in')) {
           return 'landing'; 
       }
    }

    return 'unknown';
  }
}
