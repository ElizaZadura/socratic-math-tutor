
export type Role = 'user' | 'model';

export interface ChatMessage {
  role: Role;
  text: string;
  image?: string;
  isThinking?: boolean;
}

export interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}
