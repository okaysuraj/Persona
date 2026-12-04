import type { ReactNode } from 'react';
import {
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { Colors } from '../../constants/theme';
import { SpringPressable } from './SpringPressable';

interface GlowButtonProps {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: TextStyle;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  variant?:
    | 'primary'
    | 'terracotta'
    | 'secondary'
    | 'ghost'
    | 'danger'
    | 'romantic'
    | 'forest'
    | 'burgundy'
    | 'ochre';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
}
export function GlowButton({
  title,
  onPress,
  style,
  textStyle,
  icon,
  trailingIcon,
  variant = 'terracotta',
  size = 'md',
  loading = false,
  disabled = false,
}: GlowButtonProps) {
  const secondary = variant === 'secondary' || variant === 'ghost';
  const foreground =
    variant === 'danger'
      ? Colors.danger
      : secondary
        ? Colors.text
        : Colors.textDark;
  const background =
    variant === 'ghost'
      ? 'transparent'
      : variant === 'secondary'
        ? Colors.surfaceElevated
        : variant === 'danger'
          ? 'rgba(255,128,125,0.12)'
          : Colors.primary;
  return (
    <SpringPressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      accessibilityLabel={title}
      style={[
        styles.button,
        {
          backgroundColor: background,
          minHeight: size === 'sm' ? 44 : 54,
          paddingHorizontal: size === 'sm' ? 16 : 22,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text
            style={[
              styles.text,
              { color: foreground, fontSize: size === 'sm' ? 15 : 17 },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {trailingIcon}
        </View>
      )}
    </SpringPressable>
  );
}
const styles = StyleSheet.create({
  button: {
    borderRadius: 18,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  text: {
    fontWeight: '600',
    letterSpacing: -0.2,
    flexShrink: 1,
    textAlign: 'center',
  },
});
