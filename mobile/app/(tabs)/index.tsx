import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
  RefreshControl,
  Alert,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, type Href } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, Typography } from '../../src/constants/theme';
import { GlowButton } from '../../src/components/common/GlowButton';
import { SpringPressable } from '../../src/components/common/SpringPressable';
import { Sheet } from '../../src/components/common/Sheet';
import { useCompanionStore } from '../../src/store/companionStore';
import { useAuthStore } from '../../src/store/authStore';
import { getAvatarSource } from '../../src/utils/avatar';
import { api } from '../../src/services/api';
import type { Persona } from '../../src/types';
import { styles } from '../../src/styles/tabs/index';

const ACTIVITIES = [
  {
    route: '/stories',
    icon: 'book-open',
    title: 'Stories',
    detail: 'Little glimpses into their day',
    color: '#E9C17D',
  },
  {
    route: '/together',
    icon: 'moon',
    title: 'Together',
    detail: 'Share an unhurried moment',
    color: '#AAA6DE',
  },
  {
    route: '/letters',
    icon: 'mail',
    title: 'Letters',
    detail: 'Something worth holding onto',
    color: '#F0AD96',
  },
  {
    route: '/lounge',
    icon: 'coffee',
    title: 'Lounge',
    detail: 'Pull up a chair and talk',
    color: '#D3B391',
  },
  {
    route: '/cbt',
    icon: 'sun',
    title: 'Reflect',
    detail: 'Make a little room for yourself',
    color: '#79C7A2',
  },
  {
    route: '/lifesim',
    icon: 'clock',
    title: 'Their day',
    detail: 'See what your companion is up to',
    color: '#93B5D9',
  },
  {
    route: '/telemetry',
    icon: 'activity',
    title: 'App status',
    detail: 'Service activity and diagnostics',
    color: '#B3B3C1',
  },
] as const;

export default function CompanionsScreen() {
  const router = useRouter();
  const {
    personas,
    activePersona,
    relationships,
    fetchPersonas,
    setActivePersona,
  } = useCompanionStore();
  const user = useAuthStore((state) => state.user);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importVisible, setImportVisible] = useState(false);
  const [json, setJson] = useState('');
  const [importError, setImportError] = useState('');
  useEffect(() => {
    void fetchPersonas();
  }, [fetchPersonas]);
  const current = activePersona || personas[0];
  const filtered = personas.filter((persona) =>
    `${persona.name} ${persona.archetype} ${persona.tagline}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const openChat = (persona: Persona) => {
    if (persona.id !== activePersona?.id) void setActivePersona(persona);
    router.navigate('/(tabs)/chat');
  };
  const navigate = (route: Href) => {
    setMenu(false);
    router.push(route);
  };
  const refresh = async () => {
    setRefreshing(true);
    try {
      await fetchPersonas();
    } finally {
      setRefreshing(false);
    }
  };
  const importCard = async () => {
    if (!json.trim()) return;
    setImporting(true);
    setImportError('');
    try {
      const card = await api.importCharacterCard(JSON.parse(json));
      await fetchPersonas();
      void setActivePersona(card);
      setImportVisible(false);
      setJson('');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      setImportError(
        error instanceof Error
          ? error.message
          : 'Check your character card and try again.',
      );
    } finally {
      setImporting(false);
    }
  };
  const exportCard = async () => {
    if (!current) return;
    try {
      await Share.share({
        title: current.name,
        message: JSON.stringify(
          await api.exportCharacterCard(current.id),
          null,
          2,
        ),
      });
    } catch (error) {
      Alert.alert(
        'Could not share companion',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={styles.topBar}>
          <View style={styles.brand}>
            <Ionicons
              accessible={false}
              aria-hidden
              name="aperture"
              size={24}
              color={Colors.primary}
            />
            <Text style={styles.brandName}>persona</Text>
          </View>
          <View style={styles.topActions}>
            <SpringPressable
              style={styles.iconButton}
              onPress={() => router.push('/persona/create')}
              accessibilityLabel="Create a companion"
            >
              <Feather
                accessible={false}
                aria-hidden
                name="plus"
                size={22}
                color={Colors.text}
              />
            </SpringPressable>
            <SpringPressable
              style={styles.iconButton}
              onPress={() => setMenu(true)}
              accessibilityLabel="Open activities and account"
            >
              <Feather
                accessible={false}
                aria-hidden
                name="more-horizontal"
                size={23}
                color={Colors.text}
              />
            </SpringPressable>
          </View>
        </View>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>
            {user?.display_name
              ? `A moment for you, ${user.display_name.split(' ')[0]}`
              : 'A little space to be yourself'}
          </Text>
          <Text accessibilityRole="header" style={styles.title}>
            Companions
          </Text>
        </View>
        {current && (
          <View style={styles.featuredCard}>
            <View style={styles.featuredImageWrap}>
              <Image
                source={getAvatarSource(current.avatar_url)}
                style={styles.featuredImage}
                resizeMode="cover"
                accessibilityLabel={`Portrait of ${current.name}`}
              />
              <LinearGradient
                colors={[
                  'transparent',
                  'rgba(16,17,20,0.2)',
                  'rgba(16,17,20,0.94)',
                ]}
                style={styles.imageShade}
              />
              <View style={styles.resumeBadge}>
                <View style={styles.smallDot} />
                <Text style={styles.resumeText}>Your AI companion</Text>
              </View>
              <View style={styles.featuredInfo}>
                <Text style={styles.featuredEyebrow}>
                  PICK UP WHERE YOU LEFT OFF
                </Text>
                <Text style={styles.featuredName}>{current.name}</Text>
                <Text style={styles.featuredTagline} numberOfLines={2}>
                  {current.tagline}
                </Text>
              </View>
            </View>
            <View style={styles.featuredFooter}>
              <GlowButton
                title="Let's talk"
                onPress={() => openChat(current)}
                icon={
                  <Ionicons
                    accessible={false}
                    aria-hidden
                    name="chatbubble-outline"
                    size={18}
                    color={Colors.textDark}
                  />
                }
                style={{ flex: 1 }}
              />
              <SpringPressable
                style={styles.callButton}
                onPress={() => router.push(`/call/${current.id}`)}
                accessibilityLabel={`Start a voice call with ${current.name}`}
              >
                <Feather
                  accessible={false}
                  aria-hidden
                  name="phone"
                  size={21}
                  color={Colors.primary}
                />
              </SpringPressable>
            </View>
          </View>
        )}
        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Find your connection
          </Text>
          <Text style={styles.count}>{personas.length} companions</Text>
        </View>
        <View style={styles.searchBar}>
          <Feather
            accessible={false}
            aria-hidden
            name="search"
            size={18}
            color={Colors.textMuted}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search companions"
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
            accessibilityLabel="Search companions"
            returnKeyType="search"
          />
          {!!query && (
            <SpringPressable
              onPress={() => setQuery('')}
              style={styles.clearSearch}
              accessibilityLabel="Clear search"
            >
              <Feather
                accessible={false}
                aria-hidden
                name="x-circle"
                size={18}
                color={Colors.textMuted}
              />
            </SpringPressable>
          )}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.companionShelf}
        >
          {filtered.map((persona) => (
            <SpringPressable
              key={persona.id}
              onPress={() => openChat(persona)}
              style={styles.companionCard}
              accessibilityLabel={`Chat with ${persona.name}, ${persona.archetype}`}
            >
              <Image
                source={getAvatarSource(persona.avatar_url)}
                style={styles.companionImage}
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                style={styles.companionShade}
              />
              {activePersona?.id === persona.id && (
                <View style={styles.selectedBadge}>
                  <Feather
                    accessible={false}
                    aria-hidden
                    name="check"
                    size={13}
                    color={Colors.textDark}
                  />
                </View>
              )}
              <View style={styles.companionInfo}>
                <Text style={styles.companionName} numberOfLines={1}>
                  {persona.name.split(' ')[0]}
                </Text>
                <Text style={styles.companionRole}>{persona.archetype}</Text>
              </View>
            </SpringPressable>
          ))}
        </ScrollView>
        {filtered.length === 0 && (
          <View style={styles.noResults}>
            <Feather
              accessible={false}
              aria-hidden
              name="search"
              size={24}
              color={Colors.textMuted}
            />
            <Text style={styles.noResultsTitle}>No companions found</Text>
            <Text style={styles.description}>
              Try another name or personality.
            </Text>
          </View>
        )}
        <SpringPressable
          style={styles.createRow}
          onPress={() => router.push('/persona/create')}
        >
          <View style={styles.createIcon}>
            <Feather
              accessible={false}
              aria-hidden
              name="plus"
              size={22}
              color={Colors.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Someone of your own</Text>
            <Text style={styles.description}>
              Create a companion, your way.
            </Text>
          </View>
          <Feather
            accessible={false}
            aria-hidden
            name="chevron-right"
            size={19}
            color={Colors.textMuted}
          />
        </SpringPressable>
        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            More ways to connect
          </Text>
          <SpringPressable
            onPress={() => setMenu(true)}
            style={styles.textButton}
          >
            <Text style={styles.link}>See all</Text>
          </SpringPressable>
        </View>
        <View style={styles.activityGrid}>
          <SpringPressable
            onPress={() => router.push('/together')}
            style={[styles.activityCard, { backgroundColor: '#252431' }]}
          >
            <View style={styles.activityTop}>
              <Feather
                accessible={false}
                aria-hidden
                name="moon"
                size={24}
                color="#BCB6EA"
              />
              <Feather
                accessible={false}
                aria-hidden
                name="arrow-up-right"
                size={17}
                color="#BCB6EA"
              />
            </View>
            <Text style={styles.activityTitle}>Just be together</Text>
            <Text style={styles.activityDetail}>A quiet moment. Shared.</Text>
          </SpringPressable>
          <SpringPressable
            onPress={() => router.push('/letters')}
            style={[styles.activityCard, { backgroundColor: '#2B2422' }]}
          >
            <View style={styles.activityTop}>
              <Feather
                accessible={false}
                aria-hidden
                name="mail"
                size={24}
                color={Colors.primary}
              />
              <Feather
                accessible={false}
                aria-hidden
                name="arrow-up-right"
                size={17}
                color={Colors.primary}
              />
            </View>
            <Text style={styles.activityTitle}>Words to keep</Text>
            <Text style={styles.activityDetail}>
              Letters with a little heart.
            </Text>
          </SpringPressable>
        </View>
        <View style={styles.quietFooter}>
          <Feather
            accessible={false}
            aria-hidden
            name="heart"
            size={13}
            color={Colors.textMuted}
          />
          <Text style={styles.footerText}>
            A connection that grows at your pace.
          </Text>
        </View>
      </ScrollView>
      <Sheet
        visible={menu}
        onClose={() => setMenu(false)}
        onReopen={() => setMenu(true)}
        title="Your space"
        subtitle="A few more ways to spend time together."
      >
        <View style={styles.menuGroup}>
          {ACTIVITIES.map((item, index) => (
            <SpringPressable
              key={item.route}
              style={[styles.menuRow, index > 0 && styles.menuDivider]}
              onPress={() => navigate(item.route)}
            >
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: `${item.color}18` },
                ]}
              >
                <Feather
                  accessible={false}
                  aria-hidden
                  name={item.icon}
                  size={20}
                  color={item.color}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text style={styles.menuDetail}>{item.detail}</Text>
              </View>
              <Feather
                accessible={false}
                aria-hidden
                name="chevron-right"
                size={17}
                color={Colors.textMuted}
              />
            </SpringPressable>
          ))}
        </View>
        <View style={styles.menuGroup}>
          <SpringPressable
            style={styles.menuRow}
            onPress={() => navigate('/paywall')}
          >
            <Feather
              accessible={false}
              aria-hidden
              name="star"
              size={20}
              color={Colors.primary}
            />
            <Text style={[styles.rowTitle, { flex: 1 }]}>
              Explore Persona Plus
            </Text>
            <Feather
              accessible={false}
              aria-hidden
              name="chevron-right"
              size={17}
              color={Colors.textMuted}
            />
          </SpringPressable>
          <SpringPressable
            style={[styles.menuRow, styles.menuDivider]}
            onPress={() => {
              setMenu(false);
              setImportVisible(true);
            }}
          >
            <Feather
              accessible={false}
              aria-hidden
              name="download"
              size={20}
              color={Colors.textSecondary}
            />
            <Text style={styles.rowTitle}>Import a companion</Text>
          </SpringPressable>
          {current && (
            <SpringPressable
              style={[styles.menuRow, styles.menuDivider]}
              onPress={() => {
                setMenu(false);
                void exportCard();
              }}
            >
              <Feather
                accessible={false}
                aria-hidden
                name="share"
                size={20}
                color={Colors.textSecondary}
              />
              <Text style={styles.rowTitle}>
                Share {current.name.split(' ')[0]}
              </Text>
            </SpringPressable>
          )}
        </View>
        {current && relationships[current.id] && (
          <Text style={styles.description}>
            Your connection with {current.name.split(' ')[0]}:{' '}
            {relationships[current.id].stage}
          </Text>
        )}
      </Sheet>
      <Sheet
        visible={importVisible}
        onClose={() => setImportVisible(false)}
        onReopen={() => setImportVisible(true)}
        title="Import a companion"
        subtitle="Paste a Character Card V2 to bring a familiar companion with you."
      >
        <TextInput
          accessibilityLabel="Character Card JSON"
          value={json}
          onChangeText={setJson}
          multiline
          placeholder="Paste your character card JSON here"
          placeholderTextColor={Colors.textMuted}
          style={[
            styles.importInput,
            { fontFamily: Typography.fontFamily.mono },
          ]}
        />
        {!!importError && (
          <Text accessibilityRole="alert" style={{ color: Colors.danger }}>
            {importError}
          </Text>
        )}
        <GlowButton
          title="Import companion"
          onPress={importCard}
          loading={importing}
          disabled={!json.trim()}
        />
      </Sheet>
    </SafeAreaView>
  );
}
