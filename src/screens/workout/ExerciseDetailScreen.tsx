import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { ExerciseDbExercise } from '../../api/exerciseDb';
import { getBodyPartInfo, getEquipmentName, getMuscleName } from '../../constants/exercises';

const { width } = Dimensions.get('window');

export default function ExerciseDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { t } = useTranslation();
  const exercise: ExerciseDbExercise = route.params?.exercise;

  if (!exercise) {
    return (
      <SafeArea>
        <Text style={{ color: COLORS.text, padding: SPACING.xl }}>Exercise not found</Text>
      </SafeArea>
    );
  }

  return (
    <SafeArea>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title} numberOfLines={2}>{exercise.name}</Text>
        </View>

        {/* GIF */}
        {exercise.gifUrl ? (
          <Image source={{ uri: exercise.gifUrl }} style={styles.gif} resizeMode="contain" />
        ) : (
          <View style={[styles.gif, styles.gifPlaceholder]}>
            <Ionicons name="barbell-outline" size={48} color={COLORS.textTertiary} />
          </View>
        )}

        {/* Body Parts */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>{t('workout.bodyParts')}</Text>
          <View style={styles.tagRow}>
            {exercise.bodyParts?.map((bp, i) => (
              <View key={i} style={styles.tag}>
                <Text style={styles.tagText}>{bp}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Target Muscles */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>{t('workout.targetMuscles')}</Text>
          <View style={styles.tagRow}>
            {exercise.targetMuscles?.map((m, i) => (
              <View key={i} style={[styles.tag, styles.muscleTag]}>
                <Text style={[styles.tagText, styles.muscleTagText]}>{m}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Equipment */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>{t('workout.equipment')}</Text>
          <View style={styles.tagRow}>
            {exercise.equipments?.map((eq, i) => (
              <View key={i} style={[styles.tag, styles.equipTag]}>
                <Ionicons name="fitness-outline" size={14} color={COLORS.info} />
                <Text style={[styles.tagText, styles.equipTagText]}>{eq}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Tips */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>{t('workout.tips')}</Text>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.success} />
            <Text style={styles.tipText}>{t('workout.tip1')}</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.success} />
            <Text style={styles.tipText}>{t('workout.tip2')}</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.success} />
            <Text style={styles.tipText}>{t('workout.tip3')}</Text>
          </View>
        </Card>

        <View style={{ height: SPACING.huge }} />
      </ScrollView>
    </SafeArea>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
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
    flex: 1,
    fontSize: FONTS.sizes.xl,
    fontWeight: '900',
    color: COLORS.text,
    textTransform: 'capitalize',
  },
  gif: {
    width: width - SPACING.xl * 2,
    height: 250,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.backgroundCard,
    marginBottom: SPACING.lg,
  },
  gifPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  tag: {
    backgroundColor: COLORS.accent + '20',
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  tagText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.accent,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  muscleTag: {
    backgroundColor: COLORS.success + '20',
  },
  muscleTagText: {
    color: COLORS.success,
  },
  equipTag: {
    backgroundColor: COLORS.info + '20',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  equipTagText: {
    color: COLORS.info,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  tipText: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
