import type { ReactNode } from 'react';
import {
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Colors } from '../../constants/theme';
import { useInterfacePreferences } from './InterfacePreferences';

export function Material({
  children,
  style,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { reduceTransparency, highContrast } = useInterfacePreferences();
  const solid = reduceTransparency || highContrast || Platform.OS === 'android';
  return (
    <View
      style={[
        styles.surface,
        style,
        solid && { backgroundColor: Colors.surfaceElevated },
        highContrast && { borderColor: Colors.textSecondary },
      ]}
    >
      {!solid && (
        <BlurView
          tint="dark"
          intensity={65}
          style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}
        />
      )}
      {children}
    </View>
  );
}
const styles = StyleSheet.create({
  surface: {
    overflow: 'hidden',
    backgroundColor: 'rgba(30,31,37,0.76)',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
});
