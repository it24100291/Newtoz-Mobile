import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ElementRef } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard } from '../../components/ui';
import { ThemeProvider, useAppTheme } from '../../theme/ThemeProvider';
import { radii, spacing, typography } from '../../theme/tokens';
import {
  characterStateLabels,
  initialSampleConversation,
  learningIntents,
  learningLevels,
  tozyAssetConfig,
  tozyVoiceConfig,
} from './config';
import { sampleTozyChatService } from './chatService';
import type { LearningIntent, LearningLevel, TozyChatRequest, TozyChatService, TozyConversation, TozyMessage, TozyCharacterState } from './types';

type TozyScreenProps = {
  service?: TozyChatService;
};

type RetryRequest = {
  conversationId: string;
  request: TozyChatRequest;
};

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function MessageBubble({ message }: { message: TozyMessage }) {
  const { theme } = useAppTheme();
  const isStudent = message.role === 'student';

  return (
    <View style={[styles.messageRow, isStudent && styles.studentMessageRow]}>
      {!isStudent && (
        <View style={[styles.messageAvatar, { backgroundColor: theme.colors.infoSurface }]} accessibilityElementsHidden>
          <MaterialCommunityIcons name="robot-happy-outline" size={17} color={theme.colors.info} />
        </View>
      )}
      <View
        style={[
          styles.messageBubble,
          {
            backgroundColor: isStudent ? theme.colors.primary : theme.colors.surfaceMuted,
            borderColor: isStudent ? theme.colors.primary : theme.colors.border,
          },
          isStudent ? styles.studentBubble : styles.assistantBubble,
        ]}
      >
        <View style={styles.messageMeta}>
          <Text style={[styles.senderLabel, { color: isStudent ? theme.colors.primaryText : theme.colors.info }]}>
            {isStudent ? 'You' : 'Tozy'}
          </Text>
          {message.sample && <Text style={[styles.sampleLabel, { color: isStudent ? theme.colors.primaryText : theme.colors.textMuted }]}>SAMPLE</Text>}
        </View>
        <Text style={[styles.messageText, { color: isStudent ? theme.colors.primaryText : theme.colors.text }]}>{message.text}</Text>
        {!isStudent && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Official Tozy voice playback is not available yet"
            accessibilityState={{ disabled: !tozyVoiceConfig.speechPlaybackEnabled }}
            disabled={!tozyVoiceConfig.speechPlaybackEnabled}
            style={styles.playbackButton}
          >
            <MaterialCommunityIcons name="volume-high" size={14} color={theme.colors.textMuted} />
            <Text style={[styles.playbackLabel, { color: theme.colors.textMuted }]}>Voice unavailable</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function TypingIndicator() {
  const { theme } = useAppTheme();

  return (
    <View style={styles.messageRow} accessibilityLiveRegion="polite">
      <View style={[styles.messageAvatar, { backgroundColor: theme.colors.infoSurface }]} accessibilityElementsHidden>
        <MaterialCommunityIcons name="robot-happy-outline" size={17} color={theme.colors.info} />
      </View>
      <View style={[styles.typingBubble, { backgroundColor: theme.colors.surfaceMuted, borderColor: theme.colors.border }]}>
        <ActivityIndicator size="small" color={theme.colors.info} />
        <Text style={[styles.typingText, { color: theme.colors.textMuted }]}>Tozy is preparing a sample reply…</Text>
      </View>
    </View>
  );
}

function CharacterPreview({ state }: { state: TozyCharacterState }) {
  const { theme } = useAppTheme();
  const characterStateIcon: Record<TozyCharacterState, 'robot-happy-outline' | 'head-question-outline' | 'volume-high' | 'ear-hearing' | 'emoticon-happy-outline' | 'lightbulb-on-outline'> = {
    idle: 'robot-happy-outline',
    thinking: 'head-question-outline',
    speaking: 'volume-high',
    listening: 'ear-hearing',
    happy: 'emoticon-happy-outline',
    encouraging: 'lightbulb-on-outline',
  };

  return (
    <View style={[styles.characterPanel, { backgroundColor: theme.colors.surfaceMuted, borderColor: theme.colors.border }]}>
      <View style={[styles.characterImageFrame, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]} accessibilityRole="image" accessibilityLabel="Tozy artwork preview area">
        {tozyAssetConfig.characterArtwork ? (
          <Image source={tozyAssetConfig.characterArtwork} style={styles.characterImage} contentFit="contain" accessibilityLabel="Approved Tozy character artwork" />
        ) : (
          <>
            <View style={[styles.characterHalo, { backgroundColor: theme.colors.infoSurface }]} />
            <MaterialCommunityIcons name="robot-happy-outline" size={39} color={theme.colors.info} />
          </>
        )}
      </View>
      <View style={styles.characterCopy}>
        <Text style={[styles.characterTitle, { color: theme.colors.text }]}>Your learning companion</Text>
        <Text style={[styles.characterNote, { color: theme.colors.textMuted }]}>Official Tozy artwork is pending.</Text>
        <View style={styles.characterState}>
          <MaterialCommunityIcons name={characterStateIcon[state]} size={15} color={theme.colors.info} />
          <Text style={[styles.characterStateText, { color: theme.colors.info }]}>{characterStateLabels[state]}</Text>
        </View>
      </View>
    </View>
  );
}

function HistoryModal({
  conversations,
  currentId,
  visible,
  onClose,
  onSelect,
  onNew,
}: {
  conversations: TozyConversation[];
  currentId: string;
  visible: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  const { theme } = useAppTheme();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Close chat history" onPress={onClose} />
        <View style={[styles.modalSheet, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={styles.modalHeading}>
            <View>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Chat history</Text>
              <Text style={[styles.modalSubtitle, { color: theme.colors.textMuted }]}>Saved in memory for this visit only.</Text>
            </View>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close chat history" style={styles.modalClose}>
              <MaterialCommunityIcons name="close" size={21} color={theme.colors.textMuted} />
            </Pressable>
          </View>
          <AppButton title="Start a new chat" variant="secondary" onPress={onNew} fullWidth />
          <ScrollView style={styles.historyList} contentContainerStyle={styles.historyListContent}>
            {conversations.length === 0 ? (
              <Text style={[styles.historyEmpty, { color: theme.colors.textMuted }]}>No conversations yet. Start a new chat to begin.</Text>
            ) : conversations.map((conversation) => {
              const lastMessage = conversation.messages.at(-1);
              const selected = conversation.id === currentId;
              return (
                <Pressable
                  key={conversation.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => onSelect(conversation.id)}
                  style={[styles.historyItem, { backgroundColor: selected ? theme.colors.infoSurface : theme.colors.surfaceMuted, borderColor: selected ? theme.colors.info : theme.colors.border }]}
                >
                  <View style={styles.historyItemCopy}>
                    <Text numberOfLines={1} style={[styles.historyItemTitle, { color: theme.colors.text }]}>{conversation.title}</Text>
                    <Text numberOfLines={2} style={[styles.historyItemPreview, { color: theme.colors.textMuted }]}>{lastMessage?.text ?? 'No messages yet'}</Text>
                  </View>
                  {selected && <MaterialCommunityIcons name="check-circle" size={19} color={theme.colors.info} />}
                </Pressable>
              );
            })}
          </ScrollView>
          <Text style={[styles.historyPrivacy, { color: theme.colors.textMuted }]}>Conversations are not sent to or stored on a server in sample mode.</Text>
        </View>
      </View>
    </Modal>
  );
}

function ConfirmClearModal({ visible, onCancel, onConfirm }: { visible: boolean; onCancel: () => void; onConfirm: () => void }) {
  const { theme } = useAppTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.confirmBackdrop}>
        <View style={[styles.confirmCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.confirmTitle, { color: theme.colors.text }]}>Clear this conversation?</Text>
          <Text style={[styles.confirmCopy, { color: theme.colors.textMuted }]}>This clears the messages from this temporary session.</Text>
          <View style={styles.confirmActions}>
            <AppButton title="Keep it" variant="outline" onPress={onCancel} />
            <AppButton title="Clear chat" variant="secondary" onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function TozyScreenContent({ service }: { service: TozyChatService }) {
  const { theme, mode, toggleMode } = useAppTheme();
  const [conversations, setConversations] = useState<TozyConversation[]>([initialSampleConversation]);
  const [activeConversationId, setActiveConversationId] = useState(initialSampleConversation.id);
  const [learningLevel, setLearningLevel] = useState<LearningLevel>('primary');
  const [intent, setIntent] = useState<LearningIntent>('explain');
  const [draft, setDraft] = useState('');
  const [loadingConversationId, setLoadingConversationId] = useState<string | null>(null);
  const [failedConversationId, setFailedConversationId] = useState<string | null>(null);
  const [retryRequest, setRetryRequest] = useState<RetryRequest | null>(null);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [clearVisible, setClearVisible] = useState(false);
  const [characterState, setCharacterState] = useState<TozyCharacterState>('idle');
  const scrollRef = useRef<ElementRef<typeof ScrollView>>(null);
  const shouldScrollToEnd = useRef(false);
  const requestInProgress = useRef(false);

  const activeConversation = conversations.find((item) => item.id === activeConversationId) ?? conversations[0];
  const messages = activeConversation?.messages ?? [];
  const isLoading = loadingConversationId === activeConversationId;
  const isBusy = loadingConversationId !== null;
  const canSend = Boolean(draft.trim()) && !isBusy;

  function updateConversation(conversationId: string, updater: (conversation: TozyConversation) => TozyConversation) {
    setConversations((current) => current.map((conversation) => conversation.id === conversationId ? updater(conversation) : conversation));
  }

  async function requestReply(conversationId: string, request: TozyChatRequest) {
    if (requestInProgress.current) return;
    requestInProgress.current = true;
    setLoadingConversationId(conversationId);
    setFailedConversationId(null);
    setCharacterState('thinking');

    try {
      const response = await service.sendMessage(request);
      if (!response.text.trim()) throw new Error('The response was empty.');
      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        updatedAt: Date.now(),
        messages: [...conversation.messages, {
          id: createId('assistant'),
          role: 'assistant',
          text: response.text,
          sample: response.sample,
        }],
      }));
      setRetryRequest(null);
      setCharacterState('encouraging');
    } catch {
      setFailedConversationId(conversationId);
      setRetryRequest({ conversationId, request });
      setCharacterState('idle');
    } finally {
      setLoadingConversationId((current) => current === conversationId ? null : current);
      requestInProgress.current = false;
    }
  }

  function sendMessage() {
    const text = draft.trim();
    if (!text || isBusy || requestInProgress.current || !activeConversation) return;

    const conversationId = activeConversation.id;
    const message: TozyMessage = { id: createId('student'), role: 'student', text };
    const request: TozyChatRequest = {
      intent,
      learningLevel,
      messages: [...activeConversation.messages, message].slice(-16).map(({ role, text: content }) => ({ role, text: content })),
    };

    shouldScrollToEnd.current = true;
    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      title: conversation.messages.length === 0 ? text.slice(0, 46) : conversation.title,
      updatedAt: Date.now(),
      messages: [...conversation.messages, message],
    }));
    setDraft('');
    setRetryRequest(null);
    void requestReply(conversationId, request);
  }

  function startNewConversation() {
    const conversation: TozyConversation = {
      id: createId('conversation'),
      title: 'New conversation',
      messages: [],
      updatedAt: Date.now(),
    };
    setConversations((current) => [conversation, ...current]);
    setActiveConversationId(conversation.id);
    setCharacterState('idle');
    setFailedConversationId(null);
    setRetryRequest(null);
    setDraft('');
    setHistoryVisible(false);
  }

  function clearConversation() {
    if (!activeConversation) return;
    updateConversation(activeConversation.id, (conversation) => ({
      ...conversation,
      title: 'New conversation',
      messages: [],
      updatedAt: Date.now(),
    }));
    setCharacterState('idle');
    setFailedConversationId(null);
    setRetryRequest(null);
    setDraft('');
    setClearVisible(false);
  }

  function selectConversation(conversationId: string) {
    setActiveConversationId(conversationId);
    setCharacterState('idle');
    setHistoryVisible(false);
  }

  function handleContentSizeChange() {
    if (!shouldScrollToEnd.current) return;
    shouldScrollToEnd.current = false;
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  }

  const currentCharacterState: TozyCharacterState = isLoading ? 'thinking' : characterState;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <Link href="/" asChild>
          <Pressable style={StyleSheet.flatten([styles.headerIconButton, { backgroundColor: theme.colors.surfaceMuted }])} accessibilityRole="button" accessibilityLabel="Back to Newtoz home">
            <MaterialCommunityIcons name="arrow-left" size={20} color={theme.colors.text} />
          </Pressable>
        </Link>
        <View style={styles.headerCopy}>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Meet Tozy</Text>
          <Text style={[styles.headerSubtitle, { color: theme.colors.textMuted }]}>Your Learning Companion</Text>
        </View>
        <Pressable
          onPress={toggleMode}
          accessibilityRole="button"
          accessibilityLabel={`Switch to ${mode === 'light' ? 'dark' : 'light'} theme`}
          style={[styles.headerIconButton, { backgroundColor: theme.colors.surfaceMuted }]}
        >
          <MaterialCommunityIcons name={mode === 'light' ? 'weather-night' : 'white-balance-sunny'} size={19} color={theme.colors.text} />
        </Pressable>
        <Pressable onPress={() => setHistoryVisible(true)} accessibilityRole="button" accessibilityLabel="Open chat history" style={[styles.headerIconButton, { backgroundColor: theme.colors.surfaceMuted }]}>
          <MaterialCommunityIcons name="history" size={20} color={theme.colors.text} />
        </Pressable>
        <Pressable
          onPress={() => setClearVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Clear current conversation"
          accessibilityState={{ disabled: isBusy }}
          disabled={isBusy}
          style={[styles.headerIconButton, { backgroundColor: theme.colors.surfaceMuted }, isBusy && styles.disabledControl]}
        >
          <MaterialCommunityIcons name="delete-outline" size={19} color={theme.colors.text} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.mainScroll}
        contentContainerStyle={styles.pageContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={handleContentSizeChange}
      >
        <CharacterPreview state={currentCharacterState} />

        <View style={styles.configurationSection}>
          <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>Learning level</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionRow}>
            {learningLevels.map((level) => {
              const selected = learningLevel === level.id;
              return (
                <Pressable
                  key={level.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${level.label} learning level. ${level.detail}.`}
                  accessibilityState={{ selected }}
                  onPress={() => setLearningLevel(level.id)}
                  style={[styles.levelOption, { backgroundColor: selected ? theme.colors.infoSurface : theme.colors.surface, borderColor: selected ? theme.colors.info : theme.colors.border }]}
                >
                  <Text style={[styles.levelLabel, { color: selected ? theme.colors.info : theme.colors.text }]}>{level.label}</Text>
                  <Text style={[styles.levelDetail, { color: theme.colors.textMuted }]}>{level.detail}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <Text style={[styles.sectionLabel, styles.intentHeading, { color: theme.colors.text }]}>What would help?</Text>
          <View style={styles.intentRow}>
            {learningIntents.map((option) => {
              const selected = intent === option.id;
              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setIntent(option.id)}
                  style={[styles.intentOption, { backgroundColor: selected ? theme.colors.secondary : theme.colors.surface, borderColor: selected ? theme.colors.primary : theme.colors.border }]}
                >
                  <MaterialCommunityIcons name={option.icon} size={15} color={selected ? theme.colors.secondaryText : theme.colors.textMuted} />
                  <Text style={[styles.intentLabel, { color: selected ? theme.colors.secondaryText : theme.colors.text }]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <AppCard
          title="Your conversation"
          accessory={<AppBadge label={service.mode === 'sample' ? 'SAMPLE MODE' : 'CONNECTED'} variant="information" />}
        >
          {messages.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="book-open-page-variant-outline" size={31} color={theme.colors.info} />
              <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>A fresh page</Text>
              <Text style={[styles.emptyCopy, { color: theme.colors.textMuted }]}>Ask a question, share your working, or choose a little hint to get started.</Text>
              <View style={styles.suggestionRow}>
                {['Explain a topic', 'Give me a hint'].map((suggestion) => (
                  <Pressable key={suggestion} onPress={() => setDraft(suggestion)} style={[styles.suggestion, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
                    <Text style={[styles.suggestionText, { color: theme.colors.info }]}>{suggestion}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.messages}>
              {messages.map((message) => <MessageBubble key={message.id} message={message} />)}
              {isLoading && <TypingIndicator />}
              {failedConversationId === activeConversationId && (
                <View style={[styles.errorBox, { backgroundColor: theme.colors.errorSurface, borderColor: theme.colors.error }]}>
                  <MaterialCommunityIcons name="alert-circle-outline" size={18} color={theme.colors.error} />
                  <View style={styles.errorCopy}>
                    <Text style={[styles.errorTitle, { color: theme.colors.error }]}>Tozy couldn’t reply</Text>
                    <Text style={[styles.errorMessage, { color: theme.colors.text }]}>Your message is still here. Check your connection and retry.</Text>
                  </View>
                  {retryRequest && <AppButton title="Retry" variant="outline" onPress={() => void requestReply(retryRequest.conversationId, retryRequest.request)} />}
                </View>
              )}
            </View>
          )}
        </AppCard>

        <View style={[styles.previewNotice, { backgroundColor: theme.colors.infoSurface, borderColor: theme.colors.border }]}>
          <MaterialCommunityIcons name="information-outline" size={17} color={theme.colors.info} />
          <Text style={[styles.previewNoticeText, { color: theme.colors.text }]}>Preview replies are samples. They do not check answers or provide real AI learning support.</Text>
        </View>
      </ScrollView>

      <View style={[styles.composerArea, { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border }]}>
        <View style={[styles.composer, { backgroundColor: theme.colors.surfaceMuted, borderColor: theme.colors.border }]}>
          <TextInput
            accessibilityLabel="Message Tozy"
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={sendMessage}
            placeholder="Ask Tozy something..."
            placeholderTextColor={theme.colors.textMuted}
            returnKeyType="send"
            maxLength={1200}
            editable={!isBusy}
            style={[styles.input, { color: theme.colors.text }]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send message"
            accessibilityState={{ disabled: !canSend, busy: isBusy }}
            disabled={!canSend}
            onPress={sendMessage}
            style={[styles.sendButton, { backgroundColor: theme.colors.primary }, !canSend && styles.disabledControl]}
          >
            <MaterialCommunityIcons name="arrow-up" size={21} color={theme.colors.primaryText} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voice input is unavailable until an approved voice provider is connected"
            accessibilityState={{ disabled: !tozyVoiceConfig.microphoneInputEnabled }}
            disabled={!tozyVoiceConfig.microphoneInputEnabled}
            style={[styles.micButton, { borderColor: theme.colors.border }, styles.disabledControl]}
          >
            <MaterialCommunityIcons name="microphone-outline" size={19} color={theme.colors.textMuted} />
          </Pressable>
        </View>
        <View style={styles.disclaimerRow}>
          <MaterialCommunityIcons name="shield-check-outline" size={14} color={theme.colors.textMuted} />
          <Text style={[styles.disclaimer, { color: theme.colors.textMuted }]}>AI, voice, and personal learning history are not connected.</Text>
        </View>
      </View>

      <HistoryModal
        conversations={conversations}
        currentId={activeConversationId}
        visible={historyVisible}
        onClose={() => setHistoryVisible(false)}
        onSelect={selectConversation}
        onNew={startNewConversation}
      />
      <ConfirmClearModal visible={clearVisible} onCancel={() => setClearVisible(false)} onConfirm={clearConversation} />
    </SafeAreaView>
  );
}

export function TozyScreen({ service = sampleTozyChatService }: TozyScreenProps) {
  return (
    <ThemeProvider>
      <TozyScreenContent service={service} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderBottomWidth: 1 },
  headerIconButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md },
  headerCopy: { flex: 1, minWidth: 0, paddingLeft: spacing.xs },
  headerTitle: { fontSize: typography.title, fontWeight: '900', letterSpacing: -0.3 },
  headerSubtitle: { marginTop: 1, fontSize: 10 },
  mainScroll: { flex: 1 },
  pageContent: { padding: spacing.md, paddingBottom: spacing.lg, gap: spacing.md },
  characterPanel: { minHeight: 112, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderWidth: 1, borderRadius: radii.lg },
  characterImageFrame: { width: 78, height: 82, flexShrink: 0, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 1, borderRadius: radii.md },
  characterImage: { width: 70, height: 74 },
  characterHalo: { position: 'absolute', width: 58, height: 58, borderRadius: radii.pill },
  characterCopy: { flex: 1, gap: spacing.xs },
  characterTitle: { fontSize: typography.body, fontWeight: '800' },
  characterNote: { fontSize: typography.caption },
  characterState: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.xs },
  characterStateText: { fontSize: 11, fontWeight: '700' },
  configurationSection: { gap: spacing.sm },
  sectionLabel: { fontSize: typography.caption, fontWeight: '800' },
  optionRow: { gap: spacing.sm, paddingVertical: 1 },
  levelOption: { minWidth: 104, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm, borderWidth: 1, borderRadius: radii.md },
  levelLabel: { fontSize: typography.caption, fontWeight: '800' },
  levelDetail: { marginTop: 2, fontSize: 9 },
  intentHeading: { marginTop: spacing.xs },
  intentRow: { flexDirection: 'row', gap: spacing.xs },
  intentOption: { minHeight: 36, flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: spacing.xs, borderWidth: 1, borderRadius: radii.pill },
  intentLabel: { fontSize: 10, fontWeight: '700' },
  emptyState: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg, paddingHorizontal: spacing.sm },
  emptyTitle: { fontSize: typography.bodyLarge, fontWeight: '800' },
  emptyCopy: { maxWidth: 300, fontSize: typography.caption, lineHeight: 18, textAlign: 'center' },
  suggestionRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xs },
  suggestion: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderWidth: 1, borderRadius: radii.pill },
  suggestionText: { fontSize: 11, fontWeight: '700' },
  messages: { gap: spacing.md },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs },
  studentMessageRow: { justifyContent: 'flex-end' },
  messageAvatar: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill },
  messageBubble: { maxWidth: '84%', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderRadius: radii.lg },
  assistantBubble: { borderBottomLeftRadius: radii.sm },
  studentBubble: { borderBottomRightRadius: radii.sm },
  messageMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  senderLabel: { fontSize: 10, fontWeight: '900' },
  sampleLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  messageText: { fontSize: typography.body, lineHeight: 20 },
  playbackButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm, paddingVertical: spacing.xs },
  playbackLabel: { fontSize: 10, fontWeight: '700' },
  typingBubble: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderWidth: 1, borderRadius: radii.lg },
  typingText: { fontSize: 11, fontWeight: '600' },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderWidth: 1, borderRadius: radii.md },
  errorCopy: { flex: 1, gap: 2 },
  errorTitle: { fontSize: 12, fontWeight: '800' },
  errorMessage: { fontSize: 10, lineHeight: 15 },
  previewNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderWidth: 1, borderRadius: radii.md },
  previewNoticeText: { flex: 1, fontSize: 11, lineHeight: 16 },
  composerArea: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.sm, borderTopWidth: 1 },
  composer: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.xs, borderWidth: 1, borderRadius: radii.lg },
  input: { minHeight: 40, flex: 1, minWidth: 0, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm, fontSize: typography.body },
  sendButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill },
  micButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: radii.pill },
  disabledControl: { opacity: 0.48 },
  disclaimerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingTop: spacing.xs },
  disclaimer: { fontSize: 9, textAlign: 'center' },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000066' },
  modalSheet: { maxHeight: '82%', gap: spacing.md, padding: spacing.lg, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, borderWidth: 1 },
  modalHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: typography.heading, fontWeight: '900' },
  modalSubtitle: { marginTop: spacing.xs, fontSize: typography.caption },
  modalClose: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill },
  historyList: { flexGrow: 0 },
  historyListContent: { gap: spacing.sm, paddingBottom: spacing.xs },
  historyEmpty: { paddingVertical: spacing.xl, textAlign: 'center', fontSize: typography.body },
  historyItem: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderWidth: 1, borderRadius: radii.md },
  historyItemCopy: { flex: 1, gap: spacing.xs },
  historyItemTitle: { fontSize: typography.body, fontWeight: '800' },
  historyItemPreview: { fontSize: typography.caption, lineHeight: 17 },
  historyPrivacy: { fontSize: 10, lineHeight: 15 },
  confirmBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: '#00000066' },
  confirmCard: { width: '100%', maxWidth: 420, gap: spacing.md, padding: spacing.xl, borderWidth: 1, borderRadius: radii.xl },
  confirmTitle: { fontSize: typography.title, fontWeight: '900' },
  confirmCopy: { fontSize: typography.body, lineHeight: 20 },
  confirmActions: { flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
});
