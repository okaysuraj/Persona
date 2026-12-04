import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Colors, Motion } from '../../constants/theme';
import { useInterfacePreferences } from './InterfacePreferences';
import { SpringPressable } from './SpringPressable';

export function Sheet({
  visible,
  onClose,
  onReopen,
  title,
  subtitle,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  onReopen?: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { reduceMotion } = useInterfacePreferences();
  const [mounted, setMounted] = useState(visible);
  const y = useRef(new Animated.Value(height)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const position = useRef(height);
  const origin = useRef(0);
  const visibleRef = useRef(visible);
  const closeRef = useRef(onClose);
  const reopenRef = useRef(onReopen);
  const dragging = useRef(false);
  const releaseVelocity = useRef(0);
  visibleRef.current = visible;
  closeRef.current = onClose;
  reopenRef.current = onReopen;

  useEffect(() => {
    const id = y.addListener(({ value }) => {
      position.current = value;
    });
    return () => y.removeListener(id);
  }, [y]);

  useEffect(() => {
    if (visible) setMounted(true);
    if (!visible && !mounted) return;
    if (dragging.current) return;
    const animation = Animated.parallel([
      reduceMotion
        ? Animated.timing(opacity, {
            toValue: visible ? 1 : 0,
            duration: 140,
            useNativeDriver: Platform.OS !== 'web',
          })
        : Animated.spring(y, {
            toValue: visible ? 0 : height,
            ...Motion,
            velocity: releaseVelocity.current,
            useNativeDriver: Platform.OS !== 'web',
          }),
      ...(!reduceMotion
        ? [
            Animated.timing(opacity, {
              toValue: visible ? 1 : 0,
              duration: 180,
              useNativeDriver: Platform.OS !== 'web',
            }),
          ]
        : []),
    ]);
    releaseVelocity.current = 0;
    animation.start(({ finished }) => {
      if (finished && !visibleRef.current) setMounted(false);
    });
    return () => animation.stop();
  }, [visible, mounted, height, reduceMotion, y, opacity]);

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dy) > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderGrant: () => {
        dragging.current = true;
        origin.current = position.current;
        y.stopAnimation((value) => {
          origin.current = value;
        });
        if (!visibleRef.current) {
          reopenRef.current?.();
          Animated.timing(opacity, {
            toValue: 1,
            duration: 140,
            useNativeDriver: Platform.OS !== 'web',
          }).start();
        }
      },
      onPanResponderMove: (_, gesture) => {
        const next = origin.current + gesture.dy;
        y.setValue(next >= 0 ? next : next * 0.12);
      },
      onPanResponderRelease: (_, gesture) => {
        dragging.current = false;
        releaseVelocity.current = gesture.vy * 1000;
        // Project the finger's momentum before deciding whether the sheet should dismiss.
        if (position.current + gesture.vy * 99 > 130) closeRef.current();
        else
          Animated.spring(y, {
            toValue: 0,
            ...Motion,
            velocity: releaseVelocity.current,
            useNativeDriver: Platform.OS !== 'web',
          }).start();
      },
      onPanResponderTerminate: () => {
        dragging.current = false;
        Animated.spring(y, {
          toValue: 0,
          ...Motion,
          useNativeDriver: Platform.OS !== 'web',
        }).start();
      },
    }),
  ).current;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
          <Pressable
            style={styles.scrim}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={`Close ${title}`}
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          style={[
            styles.sheet,
            {
              maxHeight: height - insets.top - 16,
              paddingBottom: Math.max(insets.bottom, 20),
              opacity: reduceMotion ? opacity : 1,
              transform: [{ translateY: reduceMotion ? 0 : y }],
            },
          ]}
        >
          <View
            {...(!reduceMotion ? pan.panHandlers : {})}
            style={styles.grabArea}
            accessible={false}
          >
            <View style={styles.grabber} />
          </View>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            <SpringPressable
              onPress={onClose}
              style={styles.close}
              accessibilityLabel={`Close ${title}`}
            >
              <Feather name="x" size={20} color={Colors.textSecondary} />
            </SpringPressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
          >
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  grabArea: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    touchAction: 'none',
  },
  grabber: {
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#5F606B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  title: {
    flex: 1,
    color: Colors.text,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { paddingHorizontal: 24, paddingBottom: 12, gap: 16 },
  subtitle: { color: Colors.textSecondary, fontSize: 16, lineHeight: 23 },
});
