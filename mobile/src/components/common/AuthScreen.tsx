import { useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { getAvatarSource } from '../../utils/avatar';
import { GlowButton } from './GlowButton';
import { SpringPressable } from './SpringPressable';

export function AuthScreen({ mode }: { mode: 'login' | 'register' }) {
  const registration = mode === 'register';
  const router = useRouter();
  const { login, register } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const submit = async () => {
    if (loading) return;
    if (!email.trim() || !password || (registration && !name.trim())) {
      setError('Please fill in each field to continue.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (registration && !agreed) {
      setError('Please agree to the terms to create your account.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (registration) await register(email.trim(), password, name.trim());
      else await login(email.trim(), password);
      router.replace('/(tabs)');
    } catch (issue) {
      setError(
        issue instanceof Error
          ? issue.message
          : 'Unable to sign in. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={styles.brand}>
            <Ionicons
              accessible={false}
              aria-hidden
              name="aperture"
              size={28}
              color={Colors.primary}
            />
            <Text style={styles.brandName}>persona</Text>
          </View>
          <View style={styles.portraits} accessible={false}>
            <Image
              source={getAvatarSource('/avatars/soren.jpg')}
              style={[styles.portrait, styles.leftPortrait]}
            />
            <Image
              source={getAvatarSource('/avatars/maya.jpg')}
              style={[styles.portrait, styles.middlePortrait]}
            />
            <Image
              source={getAvatarSource('/avatars/elena.jpg')}
              style={[styles.portrait, styles.rightPortrait]}
            />
          </View>
          <Text accessibilityRole="header" style={styles.title}>
            {registration
              ? 'A connection\nstarts with you.'
              : 'Good to have\nyou here.'}
          </Text>
          <Text style={styles.subtitle}>
            {registration
              ? 'Meet an AI companion who makes a little room for your world.'
              : 'A familiar voice. A space for your thoughts. Pick up right where you left off.'}
          </Text>
          {!!error && (
            <View style={styles.error}>
              <Feather
                accessible={false}
                aria-hidden
                name="alert-circle"
                size={18}
                color={Colors.danger}
              />
              <Text accessibilityRole="alert" style={styles.errorText}>
                {error}
              </Text>
            </View>
          )}
          <View style={styles.form}>
            {registration && (
              <View style={styles.field}>
                <Text style={styles.label}>Your name</Text>
                <TextInput
                  accessibilityLabel="Your name"
                  value={name}
                  onChangeText={(value) => {
                    setName(value);
                    setError('');
                  }}
                  placeholder="What should we call you?"
                  placeholderTextColor={Colors.textMuted}
                  style={styles.input}
                  autoComplete="name"
                  textContentType="name"
                  returnKeyType="next"
                  onSubmitEditing={() => emailRef.current?.focus()}
                />
              </View>
            )}
            <View style={styles.field}>
              <Text style={styles.label}>Email address</Text>
              <TextInput
                ref={emailRef}
                accessibilityLabel="Email address"
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setError('');
                }}
                placeholder="you@example.com"
                placeholderTextColor={Colors.textMuted}
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  ref={passwordRef}
                  accessibilityLabel="Password"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    setError('');
                  }}
                  placeholder={
                    registration ? 'Choose a password' : 'Enter your password'
                  }
                  placeholderTextColor={Colors.textMuted}
                  style={[
                    styles.input,
                    { flex: 1, backgroundColor: 'transparent' },
                  ]}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete={
                    registration ? 'new-password' : 'current-password'
                  }
                  textContentType={registration ? 'newPassword' : 'password'}
                  returnKeyType="go"
                  onSubmitEditing={submit}
                />
                <SpringPressable
                  accessibilityLabel={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  onPress={() => setShowPassword((value) => !value)}
                  style={styles.passwordToggle}
                >
                  <Feather
                    accessible={false}
                    aria-hidden
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={19}
                    color={Colors.textMuted}
                  />
                </SpringPressable>
              </View>
            </View>
          </View>
          {registration && (
            <SpringPressable
              onPress={() => {
                setAgreed((value) => !value);
                setError('');
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: agreed }}
              style={styles.agreement}
            >
              <View style={[styles.checkbox, agreed && styles.checked]}>
                {agreed && (
                  <Feather
                    accessible={false}
                    aria-hidden
                    name="check"
                    size={15}
                    color={Colors.textDark}
                  />
                )}
              </View>
              <Text style={styles.agreementText}>
                I agree to the Terms of Service & EULA. I understand companions
                are AI and abusive content is prohibited.
              </Text>
            </SpringPressable>
          )}
          <GlowButton
            title={registration ? 'Create account' : 'Sign in'}
            onPress={submit}
            loading={loading}
            style={styles.submit}
            trailingIcon={
              <Feather
                accessible={false}
                aria-hidden
                name="arrow-right"
                size={18}
                color={Colors.textDark}
              />
            }
          />
          <View style={styles.switchRow}>
            <Text style={styles.switchText}>
              {registration ? 'Already have an account?' : 'New to Persona?'}
            </Text>
            <SpringPressable
              style={styles.switchButton}
              onPress={() =>
                router.replace(
                  registration ? '/(auth)/login' : '/(auth)/register',
                )
              }
            >
              <Text style={styles.link}>
                {registration ? 'Sign in' : 'Create an account'}
              </Text>
            </SpringPressable>
          </View>
          {!registration && (
            <SpringPressable
              onPress={() => {
                setEmail('alex@companion.ai');
                setPassword('password123');
                setError('');
              }}
              style={styles.demo}
            >
              <Feather
                accessible={false}
                aria-hidden
                name="play-circle"
                size={17}
                color={Colors.textSecondary}
              />
              <Text style={styles.demoText}>Use demo credentials</Text>
            </SpringPressable>
          )}
          <View style={styles.footer}>
            <Feather
              accessible={false}
              aria-hidden
              name="aperture"
              size={13}
              color={Colors.textMuted}
            />
            <Text style={styles.footerText}>
              Your pace. Your space. Your Persona.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 24,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 32,
  },
  brandName: {
    color: Colors.text,
    fontSize: 25,
    fontWeight: '600',
    letterSpacing: -0.8,
  },
  portraits: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    height: 96,
    marginBottom: 28,
    paddingLeft: 2,
  },
  portrait: {
    width: 70,
    height: 70,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: Colors.background,
  },
  leftPortrait: { transform: [{ rotate: '-8deg' }] },
  middlePortrait: {
    width: 86,
    height: 86,
    borderRadius: 29,
    marginLeft: -12,
    zIndex: 2,
  },
  rightPortrait: { marginLeft: -12, transform: [{ rotate: '8deg' }] },
  title: {
    fontSize: 38,
    lineHeight: 43,
    letterSpacing: -1.4,
    fontWeight: '700',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 25,
    color: Colors.textSecondary,
    marginTop: 14,
    marginBottom: 28,
    maxWidth: 330,
  },
  form: { gap: 18 },
  field: { gap: 8 },
  label: { color: Colors.textSecondary, fontSize: 14, fontWeight: '500' },
  input: {
    color: Colors.text,
    fontSize: 17,
    lineHeight: 24,
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 15,
    backgroundColor: Colors.surface,
    borderRadius: 16,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
  },
  passwordToggle: {
    width: 48,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submit: { marginTop: 28 },
  error: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    padding: 14,
    backgroundColor: 'rgba(255,128,125,0.1)',
    borderRadius: 14,
    marginBottom: 20,
  },
  errorText: { flex: 1, color: Colors.danger, fontSize: 14, lineHeight: 21 },
  agreement: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 22,
    minHeight: 44,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: Colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checked: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  agreementText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 12,
  },
  switchText: { color: Colors.textSecondary, fontSize: 14 },
  switchButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  link: { color: Colors.primary, fontSize: 14, fontWeight: '600' },
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    gap: 8,
    marginTop: 12,
    borderRadius: 16,
    backgroundColor: Colors.surface,
  },
  demoText: { color: Colors.textSecondary, fontSize: 13 },
  footer: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
  footerText: { color: Colors.textMuted, fontSize: 11 },
});
