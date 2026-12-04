import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Modal,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../src/constants/theme';
import { SpringPressable } from '../../src/components/common/SpringPressable';
import { Sheet } from '../../src/components/common/Sheet';
import { GlowButton } from '../../src/components/common/GlowButton';
import { useCompanionStore } from '../../src/store/companionStore';
import { getAvatarSource } from '../../src/utils/avatar';
import { styles } from '../../src/styles/tabs/gallery';

interface MobileMoment {
  id: string;
  url: string;
  caption: string;
  tag: 'candid' | 'café' | 'sunset' | 'night' | 'special';
  date: string;
  is_favorite: boolean;
  prompt?: string;
}

const INITIAL_MOMENTS: MobileMoment[] = [
  {
    id: 'm-1',
    url: '/avatars/maya.jpg',
    caption:
      'Quiet morning with warm chamomile tea and my notebook. Thinking of you.',
    tag: 'candid',
    date: 'Today',
    is_favorite: true,
    prompt:
      'Maya Linnea drinking chamomile tea by an airy wooden window, 35mm film grain, warm morning light',
  },
  {
    id: 'm-2',
    url: '/avatars/elena.jpg',
    caption:
      'Golden hour walk along the coastal bluff before the breeze picked up.',
    tag: 'sunset',
    date: 'Yesterday',
    is_favorite: false,
    prompt:
      'Portrait of Maya at golden hour overlooking the sea, gentle wind in dark hair, warm amber tone',
  },
  {
    id: 'm-3',
    url: '/avatars/maya.jpg',
    caption:
      'Found an antiquarian bookstore tucked down an alley. Picked up a poetry collection for us.',
    tag: 'café',
    date: '3 days ago',
    is_favorite: true,
    prompt:
      'Maya browsing vintage book stacks in quiet library, soft depth of field',
  },
  {
    id: 'm-4',
    url: '/avatars/soren.jpg',
    caption: 'Studio drafting session. Clean lines and cedar aroma.',
    tag: 'candid',
    date: '4 days ago',
    is_favorite: true,
    prompt: 'Architectural drafting in minimalist Scandinavian timber studio',
  },
  {
    id: 'm-5',
    url: '/avatars/kaelen.jpg',
    caption: 'Night air on the rooftop. Looking out at the quiet city lights.',
    tag: 'night',
    date: '1 week ago',
    is_favorite: false,
    prompt:
      'Nighttime terrace, atmospheric soft city bokeh, contemplative expression',
  },
];

export default function GalleryScreen() {
  const activePersona = useCompanionStore((state) => state.activePersona);
  const { width } = useWindowDimensions();
  const [moments, setMoments] = useState<MobileMoment[]>(INITIAL_MOMENTS);
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [studio, setStudio] = useState(false);
  const selected = moments.find((item) => item.id === selectedId);
  const filtered = moments.filter(
    (item) =>
      filter === 'all' ||
      (filter === 'favorites' ? item.is_favorite : item.tag === filter),
  );
  const toggleFavorite = (id: string) => {
    setMoments((items) =>
      items.map((item) =>
        item.id === id ? { ...item, is_favorite: !item.is_favorite } : item,
      ),
    );
    void Haptics.selectionAsync();
  };
  const addScene = (scene: string, tag: MobileMoment['tag']) => {
    const photo =
      INITIAL_MOMENTS.find((item) => item.tag === tag) || INITIAL_MOMENTS[0];
    setMoments((items) => [
      {
        id: `m-${Date.now()}`,
        url: photo.url,
        caption: scene,
        tag,
        date: 'Just now',
        is_favorite: false,
        prompt: scene,
      },
      ...items,
    ]);
    setFilter('all');
    setStudio(false);
  };
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>Small moments, worth keeping</Text>
            <Text accessibilityRole="header" style={styles.title}>
              Photos
            </Text>
          </View>
          <SpringPressable
            style={styles.cameraButton}
            onPress={() => setStudio(true)}
            accessibilityLabel="Open portrait studio"
          >
            <Feather
              accessible={false}
              aria-hidden
              name="camera"
              size={22}
              color={Colors.primary}
            />
          </SpringPressable>
        </View>
        <Text style={styles.subtitle}>
          Glimpses of life with{' '}
          {activePersona?.name.split(' ')[0] || 'your companion'}.
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {[
            { id: 'all', label: 'All photos' },
            { id: 'favorites', label: 'Favorites' },
            { id: 'candid', label: 'Candid' },
            { id: 'sunset', label: 'Golden hour' },
            { id: 'café', label: 'Caf?' },
            { id: 'night', label: 'Night' },
          ].map((item) => (
            <SpringPressable
              key={item.id}
              style={[styles.filter, filter === item.id && styles.filterActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === item.id }}
              onPress={() => setFilter(item.id)}
            >
              {item.id === 'favorites' && (
                <Ionicons
                  accessible={false}
                  aria-hidden
                  name="heart"
                  size={14}
                  color={
                    filter === item.id ? Colors.textDark : Colors.textMuted
                  }
                />
              )}
              <Text
                style={[
                  styles.filterText,
                  filter === item.id && styles.filterTextActive,
                ]}
              >
                {item.label}
              </Text>
            </SpringPressable>
          ))}
        </ScrollView>
        <View style={styles.collectionHeader}>
          <Text style={styles.collectionTitle}>
            {filter === 'favorites' ? 'Close to your heart' : 'Your collection'}
          </Text>
          <Text style={styles.count}>{filtered.length} photos</Text>
        </View>
        <View style={styles.grid}>
          {filtered.map((photo) => (
            <View
              key={photo.id}
              style={[styles.tile, { width: width >= 700 ? '31.5%' : '48%' }]}
            >
              <SpringPressable
                onPress={() => setSelectedId(photo.id)}
                style={styles.photoButton}
                accessibilityLabel={`View photo: ${photo.caption}`}
              >
                <Image
                  source={getAvatarSource(photo.url)}
                  style={styles.photo}
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.6)']}
                  style={styles.photoShade}
                />
                <Text style={styles.photoTag}>
                  {photo.tag === 'sunset' ? 'Golden hour' : photo.tag}
                </Text>
              </SpringPressable>
              <SpringPressable
                onPress={() => toggleFavorite(photo.id)}
                style={styles.heart}
                accessibilityLabel={
                  photo.is_favorite
                    ? 'Remove photo from favorites'
                    : 'Add photo to favorites'
                }
                accessibilityState={{ selected: photo.is_favorite }}
              >
                <Ionicons
                  accessible={false}
                  aria-hidden
                  name={photo.is_favorite ? 'heart' : 'heart-outline'}
                  size={19}
                  color={photo.is_favorite ? '#F0AD96' : '#FFFFFF'}
                />
              </SpringPressable>
              <Text style={styles.caption} numberOfLines={2}>
                {photo.caption}
              </Text>
              <Text style={styles.date}>{photo.date}</Text>
            </View>
          ))}
        </View>
        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Ionicons
              accessible={false}
              aria-hidden
              name="heart-outline"
              size={38}
              color={Colors.primary}
            />
            <Text style={styles.emptyTitle}>A little room for favorites</Text>
            <Text style={styles.emptyDescription}>
              Tap a heart on any photo to keep it close.
            </Text>
            <GlowButton
              title="Browse all photos"
              variant="secondary"
              onPress={() => setFilter('all')}
            />
          </View>
        )}
      </ScrollView>
      <Sheet
        visible={studio}
        onClose={() => setStudio(false)}
        onReopen={() => setStudio(true)}
        title="Portrait studio"
        subtitle="Try a sample scene to add a portrait to your collection."
      >
        {[
          {
            icon: 'coffee',
            title: 'A slow café morning',
            detail: 'A warm cup and a rain-streaked window.',
            tag: 'café',
          },
          {
            icon: 'sunset',
            title: 'The last of the light',
            detail: 'A golden hour walk along the coast.',
            tag: 'sunset',
          },
          {
            icon: 'moon',
            title: 'A quiet evening',
            detail: 'City lights and a little room to dream.',
            tag: 'night',
          },
          {
            icon: 'book-open',
            title: 'Between the pages',
            detail: 'Getting lost in a favorite book.',
            tag: 'candid',
          },
        ].map((scene) => (
          <SpringPressable
            key={scene.title}
            style={styles.scene}
            onPress={() =>
              addScene(scene.detail, scene.tag as MobileMoment['tag'])
            }
          >
            <View style={styles.sceneIcon}>
              <Feather
                accessible={false}
                aria-hidden
                name={scene.icon as keyof typeof Feather.glyphMap}
                size={24}
                color={Colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sceneTitle}>{scene.title}</Text>
              <Text style={styles.sceneDetail}>{scene.detail}</Text>
            </View>
            <Feather
              accessible={false}
              aria-hidden
              name="plus"
              size={20}
              color={Colors.textMuted}
            />
          </SpringPressable>
        ))}
      </Sheet>
      <Modal
        visible={!!selected}
        animationType="fade"
        onRequestClose={() => setSelectedId(null)}
      >
        {selected && (
          <SafeAreaView style={styles.lightbox}>
            <View style={styles.lightboxHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.lightboxTitle}>A moment to keep</Text>
                <Text style={styles.date}>{selected.date}</Text>
              </View>
              <SpringPressable
                onPress={() => setSelectedId(null)}
                style={styles.close}
                accessibilityLabel="Close photo"
              >
                <Feather
                  accessible={false}
                  aria-hidden
                  name="x"
                  size={22}
                  color={Colors.text}
                />
              </SpringPressable>
            </View>
            <Image
              source={getAvatarSource(selected.url)}
              style={styles.fullImage}
              resizeMode="contain"
              accessibilityLabel={selected.caption}
            />
            <ScrollView
              style={styles.detailScroll}
              contentContainerStyle={styles.details}
            >
              <Text style={styles.fullCaption}>{selected.caption}</Text>
              <GlowButton
                title={
                  selected.is_favorite
                    ? 'Saved to favorites'
                    : 'Save to favorites'
                }
                variant={selected.is_favorite ? 'primary' : 'secondary'}
                onPress={() => toggleFavorite(selected.id)}
                icon={
                  <Ionicons
                    accessible={false}
                    aria-hidden
                    name={selected.is_favorite ? 'heart' : 'heart-outline'}
                    size={19}
                    color={
                      selected.is_favorite ? Colors.textDark : Colors.primary
                    }
                  />
                }
              />
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
  );
}
