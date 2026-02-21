import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import {
  searchExercises,
  getExercisesByBodyPart,
  getAllExercises,
  ExerciseDbExercise,
} from '../../api/exerciseDb';
import { BODY_PARTS } from '../../constants/exercises';

export default function ExerciseLibraryScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();

  const [exercises, setExercises] = useState<ExerciseDbExercise[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBodyPart, setSelectedBodyPart] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const LIMIT = 20;

  const loadExercises = useCallback(async (reset = false) => {
    if (loading) return;
    setLoading(true);

    try {
      const currentOffset = reset ? 0 : offset;
      let results: ExerciseDbExercise[] = [];

      if (searchQuery.trim()) {
        const response = await searchExercises({ search: searchQuery, offset: currentOffset, limit: LIMIT });
        results = response?.data || [];
      } else if (selectedBodyPart) {
        const response = await getExercisesByBodyPart(selectedBodyPart, { offset: currentOffset, limit: LIMIT });
        results = response?.data || [];
      } else {
        const response = await getAllExercises({ offset: currentOffset, limit: LIMIT });
        results = response?.data || [];
      }

      if (reset) {
        setExercises(results);
        setOffset(LIMIT);
      } else {
        setExercises(prev => [...prev, ...results]);
        setOffset(prev => prev + LIMIT);
      }
      setHasMore(results.length === LIMIT);
    } catch (err) {
      console.error('Error loading exercises:', err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedBodyPart, offset, loading]);

  useEffect(() => {
    loadExercises(true);
  }, [searchQuery, selectedBodyPart]);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    setOffset(0);
    setHasMore(true);
  };

  const handleBodyPartFilter = (bodyPart: string) => {
    if (selectedBodyPart === bodyPart) {
      setSelectedBodyPart(null);
    } else {
      setSelectedBodyPart(bodyPart);
    }
    setSearchQuery('');
    setOffset(0);
    setHasMore(true);
  };

  const renderExerciseItem = ({ item }: { item: ExerciseDbExercise }) => (
    <TouchableOpacity
      style={styles.exerciseCard}
      onPress={() => navigation.navigate('ExerciseDetail', { exercise: item })}
    >
      {item.gifUrl ? (
        <Image source={{ uri: item.gifUrl }} style={styles.exerciseGif} resizeMode="cover" />
      ) : (
        <View style={[styles.exerciseGif, styles.exercisePlaceholder]}>
          <Ionicons name="barbell-outline" size={24} color={COLORS.textTertiary} />
        </View>
      )}
      <View style={styles.exerciseInfo}>
        <Text style={styles.exerciseName} numberOfLines={2}>{item.name}</Text>
        <View style={styles.exerciseTags}>
          {item.bodyParts?.slice(0, 2).map((bp, i) => (
            <View key={i} style={styles.tag}>
              <Text style={styles.tagText}>{bp}</Text>
            </View>
          ))}
        </View>
        <View style={styles.exerciseMeta}>
          {item.equipments?.slice(0, 1).map((eq, i) => (
            <Text key={i} style={styles.equipmentText}>
              <Ionicons name="fitness-outline" size={12} color={COLORS.textTertiary} /> {eq}
            </Text>
          ))}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={COLORS.textTertiary} />
    </TouchableOpacity>
  );

  return (
    <SafeArea>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('workout.exerciseLibrary')}</Text>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.textTertiary} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={handleSearch}
            placeholder={t('workout.searchExercises')}
            placeholderTextColor={COLORS.textTertiary}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Body Part Filters */}
        <FlatList
          horizontal
          data={BODY_PARTS}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          style={styles.filterList}
          contentContainerStyle={styles.filterContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedBodyPart === item.id && styles.filterChipSelected,
              ]}
              onPress={() => handleBodyPartFilter(item.id)}
            >
              <Ionicons
                name={item.icon as any}
                size={16}
                color={selectedBodyPart === item.id ? COLORS.text : COLORS.textSecondary}
              />
              <Text
                style={[
                  styles.filterChipText,
                  selectedBodyPart === item.id && styles.filterChipTextSelected,
                ]}
              >
              {item.nameFr}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Exercise List */}
        <FlatList
          data={exercises}
          keyExtractor={(item) => item.exerciseId}
          renderItem={renderExerciseItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={() => hasMore && loadExercises(false)}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loading ? (
              <ActivityIndicator size="small" color={COLORS.accent} style={{ padding: SPACING.lg }} />
            ) : null
          }
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={40} color={COLORS.textTertiary} />
                <Text style={styles.emptyText}>{t('workout.noExercisesFound')}</Text>
              </View>
            ) : null
          }
        />
      </View>
    </SafeArea>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '900',
    color: COLORS.text,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    marginHorizontal: SPACING.xl,
    paddingHorizontal: SPACING.md,
    height: 44,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  filterList: {
    maxHeight: 44,
    marginTop: SPACING.md,
  },
  filterContent: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipSelected: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  filterChipText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  filterChipTextSelected: {
    color: COLORS.text,
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.huge,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
  },
  exerciseGif: {
    width: 60,
    height: 60,
    borderRadius: BORDER_RADIUS.sm,
  },
  exercisePlaceholder: {
    backgroundColor: COLORS.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseInfo: {
    flex: 1,
    gap: 4,
  },
  exerciseName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
    textTransform: 'capitalize',
  },
  exerciseTags: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  tag: {
    backgroundColor: COLORS.accent + '20',
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.accent,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  exerciseMeta: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  equipmentText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
    textTransform: 'capitalize',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
    gap: SPACING.md,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
});
