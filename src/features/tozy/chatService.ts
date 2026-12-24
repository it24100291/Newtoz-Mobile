import type { LearningIntent, LearningLevel, TozyChatRequest, TozyChatResponse, TozyChatService } from './types';

const levelLeadIn: Record<LearningLevel, string> = {
  early: 'Let’s take one small step at a time.',
  primary: 'Let’s break the idea into clear steps.',
  secondary: 'Let’s find the key idea and work through it.',
  university: 'Let’s examine the concepts and reason through them.',
};

const intentText: Record<LearningIntent, string> = {
  explain: 'When connected, Tozy can explain a lesson step by step. This is only a sample response.',
  check: 'When connected, Tozy can review your working and explain what needs another look. This is only a sample response.',
  hint: 'When connected, Tozy can offer a hint tailored to your question. This is only a sample response.',
};

function delay(milliseconds: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, milliseconds));
}

/** Local preview adapter. Replace only after an approved authenticated Tozy API exists. */
export const sampleTozyChatService: TozyChatService = {
  mode: 'sample',
  async sendMessage(request: TozyChatRequest): Promise<TozyChatResponse> {
    await delay(550);
    return {
      text: `${levelLeadIn[request.learningLevel]} ${intentText[request.intent]}`,
      sample: true,
    };
  },
};
