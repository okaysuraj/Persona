import { useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/theme';
import { SpringPressable } from '../common/SpringPressable';

interface Props {
  onSend: (text: string) => void;
  onRequestPhoto?: () => void;
  onOpenTools?: () => void;
  onVoice?: () => void;
  disabled?: boolean;
}
export function ChatInput({
  onSend,
  onRequestPhoto,
  onOpenTools,
  onVoice,
  disabled = false,
}: Props) {
  const [text, setText] = useState('');
  const canSend = Boolean(text.trim()) && !disabled;
  const send = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };
  return (
    <View style={styles.wrapper}>
      {(onOpenTools || onRequestPhoto) && (
        <SpringPressable
          onPress={onOpenTools || onRequestPhoto}
          style={styles.tool}
          accessibilityLabel="Conversation tools"
          disabled={disabled}
        >
          <Feather
            accessible={false}
            aria-hidden
            name="plus"
            size={23}
            color={Colors.textSecondary}
          />
        </SpringPressable>
      )}
      <View style={styles.field}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Message..."
          placeholderTextColor={Colors.textMuted}
          style={styles.input}
          multiline
          numberOfLines={1}
          maxLength={4000}
          accessibilityLabel="Message your companion"
        />
        {!text.trim() && onVoice ? (
          <SpringPressable
            onPress={onVoice}
            disabled={disabled}
            style={styles.voice}
            accessibilityLabel="Start a voice call"
          >
            <Feather
              accessible={false}
              aria-hidden
              name="mic"
              size={21}
              color={Colors.primary}
            />
          </SpringPressable>
        ) : (
          <SpringPressable
            onPress={send}
            disabled={!canSend}
            style={[
              styles.send,
              {
                backgroundColor: canSend
                  ? Colors.primary
                  : Colors.surfaceElevated,
              },
            ]}
            accessibilityLabel="Send message"
            accessibilityState={{ disabled: !canSend }}
          >
            <Feather
              accessible={false}
              aria-hidden
              name="arrow-up"
              size={22}
              color={canSend ? Colors.textDark : Colors.textMuted}
            />
          </SpringPressable>
        )}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  tool: {
    width: 46,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: Colors.surface,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: Colors.borderHighlight,
    padding: 4,
    paddingLeft: 16,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 42,
    maxHeight: 140,
    color: Colors.text,
    fontSize: 17,
    lineHeight: 24,
    paddingTop: 9,
    paddingBottom: 9,
    paddingRight: 8,
  },
  send: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voice: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
