import type { ImageSource } from 'expo-image';
import type { LearningIntent, LearningLevel, TozyCharacterState } from './types';

export const learningLevels: { id: LearningLevel; label: string; detail: string }[] = [
  { id: 'early', label: 'Early', detail: 'Short and simple' },
  { id: 'primary', label: 'Primary', detail: 'Clear examples' },
  { id: 'secondary', label: 'Secondary', detail: 'More detail' },
  { id: 'university', label: 'University', detail: 'Deeper concepts' },
];

export const learningIntents: { id: LearningIntent; label: string; icon: 'lightbulb-outline' | 'check-decagram-outline' | 'comment-question-outline' }[] = [
  { id: 'explain', label: 'Explain', icon: 'lightbulb-outline' },
  { id: 'check', label: 'Check my work', icon: 'check-decagram-outline' },
  { id: 'hint', label: 'Give a hint', icon: 'comment-question-outline' },
];

/** Set this to an approved local image source when the official Tozy artwork is delivered. */
export const tozyAssetConfig: { characterArtwork: ImageSource | string | number | null } = {
  characterArtwork: null,
};

/** Voice stays unavailable until a provider and voice are approved by the supervisor. */
export const tozyVoiceConfig = {
  microphoneInputEnabled: false,
  speechPlaybackEnabled: false,
  provider: null as string | null,
};

export const characterStateLabels: Record<TozyCharacterState, string> = {
  idle: 'Ready when you are',
  thinking: 'Thinking through a reply',
  speaking: 'Speaking',
  listening: 'Listening',
  happy: 'Happy to learn with you',
  encouraging: 'Keep going, you’ve got this',
};

export const initialSampleConversation = {
  id: 'sample-fractions',
  title: 'Sample: fractions',
  updatedAt: 0,
  messages: [
    { id: 'sample-welcome', role: 'assistant', text: 'Hi there! I’m happy you’re here. What would you like to learn today?', sample: true },
    { id: 'sample-question', role: 'student', text: 'Can you help me understand fractions?', sample: true },
    { id: 'sample-answer', role: 'assistant', text: 'A fraction shows part of a whole. This is a sample preview, not an AI-generated lesson.', sample: true },
  ],
} satisfies import('./types').TozyConversation;
