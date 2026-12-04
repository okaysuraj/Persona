import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  ActivityIndicator,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../src/constants/theme';
import { ChatBubble } from '../../src/components/chat/ChatBubble';
import { ChatInput } from '../../src/components/chat/ChatInput';
import { SpringPressable } from '../../src/components/common/SpringPressable';
import { Sheet } from '../../src/components/common/Sheet';
import { Material } from '../../src/components/common/Material';
import { GlowButton } from '../../src/components/common/GlowButton';
import { useInterfacePreferences } from '../../src/components/common/InterfacePreferences';
import { useCompanionStore } from '../../src/store/companionStore';
import { getAvatarSource } from '../../src/utils/avatar';
import { api } from '../../src/services/api';
import { styles } from '../../src/styles/tabs/chat';

const CONTEXTS = [
  {
    id: 'late_night',
    icon: 'moon',
    label: 'Winding down',
    prompt: "It's late night here, winding down in quiet darkness.",
  },
  {
    id: 'steps',
    icon: 'wind',
    label: 'After a walk',
    prompt: 'I just took a long walk and feel pleasantly tired.',
  },
  {
    id: 'rain',
    icon: 'cloud-drizzle',
    label: 'A rainy day',
    prompt: 'Rain is tapping on my window. It feels quiet and melancholic.',
  },
  {
    id: 'focus',
    icon: 'coffee',
    label: 'A slow morning',
    prompt: 'Drinking warm coffee and feeling peaceful and centered.',
  },
] as const;
const SCENES = [
  {
    id: 'desk',
    label: 'Reading desk',
    icon: 'book',
    desc: 'A sunlit desk with journals, tea, and warm ambient light',
  },
  {
    id: 'rain',
    label: 'Rainy window',
    icon: 'cloud-drizzle',
    desc: 'A rain-streaked window overlooking a quiet evening street',
  },
  {
    id: 'coffee',
    label: 'Coffee corner',
    icon: 'coffee',
    desc: 'A warm wooden table with a steaming ceramic cup and notebook',
  },
  {
    id: 'sky',
    label: 'Twilight sky',
    icon: 'sunset',
    desc: 'Deep violet twilight over distant rooftops and trees',
  },
] as const;
interface VisionResult {
  observation: string;
  companion_appraisal: string;
}

export default function ChatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { reduceMotion } = useInterfacePreferences();
  const { activePersona, messages, sendMessage, isStreaming, fetchMessages } =
    useCompanionStore();
  const scrollRef = useRef<ScrollView>(null);
  const follow = useRef(true);
  const [tools, setTools] = useState(false);
  const [context, setContext] = useState<string | null>(null);
  const [vision, setVision] = useState(false);
  const [scene, setScene] = useState<(typeof SCENES)[number]>(SCENES[0]);
  const [result, setResult] = useState<VisionResult | null>(null);
  const [inspecting, setInspecting] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [sendError, setSendError] = useState('');
  const selectedContext = CONTEXTS.find((item) => item.id === context);
  useEffect(() => {
    if (activePersona) {
      follow.current = true;
      void fetchMessages(activePersona.id);
    }
  }, [activePersona?.id, fetchMessages]);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () =>
      setKeyboard(true),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboard(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  const send = (text: string) => {
    if (isStreaming || !activePersona) return;
    follow.current = true;
    setSendError('');
    void sendMessage(
      selectedContext ? `[Context: ${selectedContext.prompt}] ${text}` : text,
    ).catch(() =>
      setSendError(
        'Message not delivered. Check your connection and try again.',
      ),
    );
  };
  const call = () => {
    if (activePersona) router.push(`/call/${activePersona.id}`);
  };
  const inspect = async () => {
    if (!activePersona || inspecting) return;
    setInspecting(true);
    try {
      setResult(
        await api.inspectVision(
          activePersona.id,
          'sample_base64_surroundings_stream',
          'image/jpeg',
          `Imagine these surroundings: ${scene.desc}. What do you notice?`,
        ),
      );
    } catch {
      setResult({
        observation: scene.desc,
        companion_appraisal:
          'There is something comforting about a moment like this. What does this place bring to mind for you?',
      });
    } finally {
      setInspecting(false);
    }
  };
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={[
          styles.keyboard,
          { paddingBottom: keyboard ? 0 : 94 + insets.bottom },
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.conversation}>
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={32}
            onScroll={({
              nativeEvent: { contentOffset, contentSize, layoutMeasurement },
            }) => {
              follow.current =
                contentSize.height -
                  contentOffset.y -
                  layoutMeasurement.height <
                120;
            }}
            onContentSizeChange={() => {
              if (follow.current)
                scrollRef.current?.scrollToEnd({ animated: !reduceMotion });
            }}
            contentContainerStyle={styles.messages}
          >
            <View style={styles.conversationIntro}>
              <Feather
                accessible={false}
                aria-hidden
                name="aperture"
                size={14}
                color={Colors.primary}
              />
              <Text style={styles.introText}>
                A conversation with your AI companion
              </Text>
            </View>
            {messages.length === 0 && (
              <View style={styles.empty}>
                {activePersona && (
                  <Image
                    source={getAvatarSource(activePersona.avatar_url)}
                    style={styles.emptyAvatar}
                  />
                )}
                <Text style={styles.emptyTitle}>
                  {activePersona
                    ? `Say hello to ${activePersona.name.split(' ')[0]}`
                    : 'Choose your companion'}
                </Text>
                <Text style={styles.emptySubtitle}>
                  Start wherever you are. There is no right thing to say.
                </Text>
                {activePersona ? (
                  [
                    'How was your day?',
                    'I could use a listening ear.',
                    'Tell me something about yourself.',
                  ].map((prompt) => (
                    <SpringPressable
                      key={prompt}
                      onPress={() => send(prompt)}
                      style={styles.icebreaker}
                      disabled={isStreaming}
                    >
                      <Text style={styles.icebreakerText}>{prompt}</Text>
                      <Feather
                        accessible={false}
                        aria-hidden
                        name="arrow-up-left"
                        size={16}
                        color={Colors.primary}
                      />
                    </SpringPressable>
                  ))
                ) : (
                  <GlowButton
                    title="Browse companions"
                    onPress={() => router.navigate('/(tabs)')}
                  />
                )}
              </View>
            )}
            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message}
                companionAvatar={activePersona?.avatar_url}
                companionName={activePersona?.name}
              />
            ))}
            {isStreaming && (
              <View style={styles.thinking} accessibilityLiveRegion="polite">
                <ActivityIndicator color={Colors.primary} size="small" />
                <Text style={styles.thinkingText}>
                  {activePersona?.name.split(' ')[0] || 'Your companion'} is
                  thinking...
                </Text>
              </View>
            )}
          </ScrollView>
          <Material style={styles.header}>
            <SpringPressable
              style={styles.back}
              onPress={() => router.navigate('/(tabs)')}
              accessibilityLabel="Back to companions"
            >
              <Feather
                accessible={false}
                aria-hidden
                name="chevron-left"
                size={25}
                color={Colors.primary}
              />
            </SpringPressable>
            {activePersona && (
              <Image
                source={getAvatarSource(activePersona.avatar_url)}
                style={styles.avatar}
              />
            )}
            <View style={styles.identity}>
              <Text numberOfLines={1} style={styles.name}>
                {activePersona?.name.split(' ')[0] || 'Chat'}
              </Text>
              <Text style={styles.status}>
                {isStreaming ? 'Thinking...' : 'Your AI companion'}
              </Text>
            </View>
            <SpringPressable
              style={styles.headerButton}
              onPress={call}
              disabled={!activePersona}
              accessibilityLabel="Start voice call"
            >
              <Feather
                accessible={false}
                aria-hidden
                name="phone"
                size={21}
                color={Colors.primary}
              />
            </SpringPressable>
            <SpringPressable
              style={styles.headerButton}
              onPress={() => setTools(true)}
              accessibilityLabel="Conversation options"
            >
              <Feather
                accessible={false}
                aria-hidden
                name="more-horizontal"
                size={22}
                color={Colors.textSecondary}
              />
            </SpringPressable>
          </Material>
        </View>
        {!!sendError && (
          <View style={styles.sendError} accessibilityLiveRegion="polite">
            <Feather
              accessible={false}
              aria-hidden
              name="alert-circle"
              size={17}
              color={Colors.danger}
            />
            <Text accessibilityRole="alert" style={styles.sendErrorText}>
              {sendError}
            </Text>
            <SpringPressable
              style={styles.dismissError}
              onPress={() => setSendError('')}
              accessibilityLabel="Dismiss message error"
            >
              <Feather
                accessible={false}
                aria-hidden
                name="x"
                size={17}
                color={Colors.textSecondary}
              />
            </SpringPressable>
          </View>
        )}
        {selectedContext && (
          <View style={styles.contextIndicator}>
            <Feather
              accessible={false}
              aria-hidden
              name={selectedContext.icon}
              size={14}
              color={Colors.primary}
            />
            <Text style={styles.contextText}>{selectedContext.label}</Text>
            <SpringPressable
              style={styles.removeContext}
              onPress={() => setContext(null)}
              accessibilityLabel="Remove conversation context"
            >
              <Feather
                accessible={false}
                aria-hidden
                name="x"
                size={15}
                color={Colors.textSecondary}
              />
            </SpringPressable>
          </View>
        )}
        <ChatInput
          onSend={send}
          onOpenTools={() => setTools(true)}
          onVoice={call}
          disabled={isStreaming || !activePersona}
        />
      </KeyboardAvoidingView>
      <Sheet
        visible={tools}
        onClose={() => setTools(false)}
        onReopen={() => setTools(true)}
        title="A little more context"
        subtitle="Let your companion meet you where you are."
      >
        <View style={styles.contextGrid}>
          {CONTEXTS.map((item) => (
            <SpringPressable
              key={item.id}
              accessibilityState={{ selected: context === item.id }}
              onPress={() => {
                setContext(context === item.id ? null : item.id);
                setTools(false);
              }}
              style={[
                styles.contextOption,
                context === item.id && styles.contextSelected,
              ]}
            >
              <Feather
                accessible={false}
                aria-hidden
                name={item.icon}
                size={21}
                color={
                  context === item.id ? Colors.primary : Colors.textSecondary
                }
              />
              <Text style={styles.optionText}>{item.label}</Text>
              {context === item.id && (
                <Feather
                  accessible={false}
                  aria-hidden
                  name="check"
                  size={17}
                  color={Colors.primary}
                />
              )}
            </SpringPressable>
          ))}
        </View>
        <View style={styles.toolGroup}>
          <SpringPressable
            style={styles.toolRow}
            disabled={isStreaming || !activePersona}
            onPress={() => {
              setTools(false);
              send(
                'Could you capture and share a quiet portrait of this moment?',
              );
            }}
          >
            <Feather
              accessible={false}
              aria-hidden
              name="camera"
              size={21}
              color={Colors.primary}
            />
            <Text style={styles.toolText}>Ask for a photo</Text>
            <Feather
              accessible={false}
              aria-hidden
              name="chevron-right"
              size={18}
              color={Colors.textMuted}
            />
          </SpringPressable>
          <SpringPressable
            style={styles.toolRow}
            onPress={() => {
              setTools(false);
              setVision(true);
            }}
          >
            <Feather
              accessible={false}
              aria-hidden
              name="eye"
              size={21}
              color="#93B5D9"
            />
            <Text style={styles.toolText}>Imagine a scene together</Text>
            <Feather
              accessible={false}
              aria-hidden
              name="chevron-right"
              size={18}
              color={Colors.textMuted}
            />
          </SpringPressable>
          <SpringPressable
            style={styles.toolRow}
            onPress={() => {
              setTools(false);
              router.navigate('/(tabs)/memory');
            }}
          >
            <Feather
              accessible={false}
              aria-hidden
              name="book-open"
              size={21}
              color="#BCB6EA"
            />
            <Text style={styles.toolText}>Shared memories</Text>
            <Feather
              accessible={false}
              aria-hidden
              name="chevron-right"
              size={18}
              color={Colors.textMuted}
            />
          </SpringPressable>
          <SpringPressable
            style={styles.toolRow}
            onPress={() => {
              setTools(false);
              router.push('/lifesim');
            }}
          >
            <Feather
              accessible={false}
              aria-hidden
              name="clock"
              size={21}
              color={Colors.success}
            />
            <Text style={styles.toolText}>Their day</Text>
            <Feather
              accessible={false}
              aria-hidden
              name="chevron-right"
              size={18}
              color={Colors.textMuted}
            />
          </SpringPressable>
        </View>
      </Sheet>
      <Sheet
        visible={vision}
        onClose={() => setVision(false)}
        onReopen={() => setVision(true)}
        title="Imagine a scene"
        subtitle="Choose a sample scene and see what it brings to mind. These are imagined surroundings, rather than your camera feed."
      >
        <View style={styles.contextGrid}>
          {SCENES.map((item) => (
            <SpringPressable
              key={item.id}
              disabled={inspecting}
              accessibilityState={{ selected: scene.id === item.id }}
              style={[
                styles.contextOption,
                scene.id === item.id && styles.contextSelected,
              ]}
              onPress={() => {
                setScene(item);
                setResult(null);
              }}
            >
              <Feather
                accessible={false}
                aria-hidden
                name={item.icon}
                size={19}
                color={Colors.primary}
              />
              <Text style={styles.optionText}>{item.label}</Text>
            </SpringPressable>
          ))}
        </View>
        <Text style={styles.sceneDescription}>{scene.desc}</Text>
        {result ? (
          <View style={styles.visionResult}>
            <Text style={styles.resultText}>{result.observation}</Text>
            <Text style={styles.sceneDescription}>
              {result.companion_appraisal}
            </Text>
            <GlowButton
              title="Continue in chat"
              disabled={isStreaming}
              onPress={() => {
                send(
                  `Let's imagine ${scene.desc.toLowerCase()}. ${result.observation}`,
                );
                setVision(false);
                setResult(null);
              }}
            />
          </View>
        ) : (
          <GlowButton
            title="Explore this scene"
            onPress={inspect}
            loading={inspecting}
          />
        )}
      </Sheet>
    </SafeAreaView>
  );
}
