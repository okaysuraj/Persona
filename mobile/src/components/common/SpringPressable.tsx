import { useRef, useState, type ComponentProps } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Motion } from '../../constants/theme';
import { useInterfacePreferences } from './InterfacePreferences';

type Props = Omit<ComponentProps<typeof Pressable>, 'style'> & {
  style?: StyleProp<ViewStyle>;
  scale?: number;
};
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function SpringPressable({
  children,
  style,
  scale = 0.97,
  onPressIn,
  onPressOut,
  disabled,
  ...props
}: Props) {
  const progress = useRef(new Animated.Value(1)).current;
  const [pressed, setPressed] = useState(false);
  const { reduceMotion } = useInterfacePreferences();
  const move = (value: number) => {
    if (reduceMotion) {
      progress.setValue(1);
      return;
    }
    Animated.spring(progress, {
      toValue: value,
      ...Motion,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...props}
      disabled={disabled}
      onPressIn={(event) => {
        setPressed(true);
        move(scale);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        move(1);
        onPressOut?.(event);
      }}
      style={[
        style,
        { transform: [{ scale: progress }] },
        pressed && { opacity: 0.8 },
        disabled && { opacity: 0.45 },
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}
