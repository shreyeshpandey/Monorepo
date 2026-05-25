import * as crypto from "crypto";

export interface HashParams {
  url: string;
  workflowStage: string;
  activeModalText?: string;
  primaryElements: string[]; // text or TIDs
}

export class SemanticHasher {
  public static generate(params: HashParams): string {
    const payload = JSON.stringify({
      url: params.url.split('?')[0], // ignore query params
      workflowStage: params.workflowStage,
      activeModal: params.activeModalText || null,
      primary: params.primaryElements.sort()
    });
    return crypto.createHash('sha256').update(payload).digest('hex').substring(0, 16);
  }
}
