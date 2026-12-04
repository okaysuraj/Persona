import type { ReactNode } from 'react';
import { View, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Colors } from '../../constants/theme';
import { SpringPressable } from './SpringPressable';

interface Props {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  onPress?: () => void;
  active?: boolean;
}
export function DoubleBezelCard({
  children,
  style,
  innerStyle,
  onPress,
  active = false,
}: Props) {
  const content = (
    <View style={[styles.card, active && styles.active, style]}>
      <View style={[styles.inner, innerStyle]}>{children}</View>
    </View>
  );
  return onPress ? (
    <SpringPressable onPress={onPress}>{content}</SpringPressable>
  ) : (
    content
  );
}
const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    overflow: 'hidden',
  },
  active: { borderColor: Colors.terracottaBorder },
  inner: { padding: 20 },
});
