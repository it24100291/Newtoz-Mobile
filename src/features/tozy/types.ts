export type LearningLevel = 'early' | 'primary' | 'secondary' | 'university';
export type LearningIntent = 'explain' | 'check' | 'hint';
export type TozyCharacterState = 'idle' | 'thinking' | 'speaking' | 'listening' | 'happy' | 'encouraging';

export type TozyMessage = {
  id: string;
  role: 'student' | 'assistant';
  text: string;
  sample?: boolean;
};

export type TozyConversation = {
  id: string;
  title: string;
  messages: TozyMessage[];
  updatedAt: number;
};

export type TozyChatRequest = {
  intent: LearningIntent;
  learningLevel: LearningLevel;
  messages: Pick<TozyMessage, 'role' | 'text'>[];
};

export type TozyChatResponse = {
  text: string;
  sample: boolean;
};

export interface TozyChatService {
  readonly mode: 'sample' | 'backend';
  sendMessage(request: TozyChatRequest): Promise<TozyChatResponse>;
}
