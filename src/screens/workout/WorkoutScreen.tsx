import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useWorkoutStore, useAuthStore } from '../../store/useStore';
import { generateWorkoutPlan } from '../../api/blackbox';

export default function WorkoutScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { currentPlan, setCurrentPlan } = useWorkoutStore();
  const { profile } = useAuthStore();
  const [generating, setGenerating] = useState(false);

  const handleGeneratePlan = async () => {
    if (!profile) {
      Alert.alert(t('errors.error'), t('workout.completeProfile'));
      return;
    }

    setGenerating(true);
    try {
      const response = await generateWorkoutPlan({
        fitnessLevel: profile.fitnessLevel,
        goals: profile.goals,
        equipment: profile.equipment,
        daysPerWeek: profile.daysPerWeek,
        sessionDuration: profile.sessionDuration,
        injuries: profile.injuries,
      });

      if (response) {
        // Try to parse JSON from AI response
        let parsed: any = {};
        try {
          const jsonMatch = response.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            parsed = JSON.parse(jsonMatch[0]);
          }
        } catch (e) {
          console.warn('Could not parse AI response as JSON');
        }

        setCurrentPlan({
          id: Date.now().toString(),
          userId: profile.userId,
          name: parsed.planName || t('workout.aiPlan'),
          description: parsed.description || '',
          duration: parsed.duration || '4 weeks',
          daysPerWeek: profile.daysPerWeek,
          workouts: parsed.workouts || [],
          createdAt: new Date().toISOString(),
          isActive: true,
          generatedByAI: true,
        });
      }
    } catch (err) {
      Alert.alert(t('errors.error'), t('errors.networkError'));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <SafeArea>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('workout.title')}</Text>
          <TouchableOpacity
            style={styles.scheduleButton}
            onPress={() => navigation.navigate('GymSchedule')}
          >
            <Ionicons name="calendar-outline" size={22} color={COLORS.accent} />
          </TouchableOpacity>
        </View>

        {/* Quick Start */}
        <Button
          title={t('workout.startWorkout')}
          onPress={() => navigation.navigate('ActiveWorkout')}
          size="large"
          icon={<Ionicons name="play" size={20} color={COLORS.text} />}
          style={{ marginBottom: SPACING.lg }}
        />

        {/* Current Plan */}
        <Text style={styles.sectionTitle}>{t('workout.currentPlan')}</Text>
        {currentPlan ? (
          <Card style={styles.planCard} onPress={() => navigation.navigate('WorkoutPlan')}>
            <View style={styles.planHeader}>
              <View>
                <Text style={styles.planName}>{currentPlan.name}</Text>
                <Text style={styles.planDesc}>{currentPlan.description}</Text>
              </View>
              {currentPlan.generatedByAI && (
                <View style={styles.aiBadge}>
                  <Ionicons name="flash" size={12} color={COLORS.text} />
                  <Text style={styles.aiBadgeText}>AI</Text>
                </View>
              )}
            </View>
            <View style={styles.planMeta}>
              <View style={styles.planMetaItem}>
                <Ionicons name="calendar-outline" size={14} color={COLORS.textTertiary} />
                <Text style={styles.planMetaText}>{currentPlan.daysPerWeek} {t('workout.daysWeek')}</Text>
              </View>
              <View style={styles.planMetaItem}>
                <Ionicons name="time-outline" size={14} color={COLORS.textTertiary} />
                <Text style={styles.planMetaText}>{currentPlan.duration}</Text>
              </View>
            </View>
            {currentPlan.workouts?.map((workout, index) => (
              <View key={index} style={styles.workoutDay}>
                <Text style={styles.workoutDayName}>{workout.name}</Text>
                <Text style={styles.workoutDayExercises}>
                  {workout.exercises?.length || 0} {t('workout.exercises')}
                </Text>
              </View>
            ))}
          </Card>
        ) : (
          <Card style={styles.noPlanCard}>
            <Ionicons name="barbell-outline" size={40} color={COLORS.textTertiary} />
            <Text style={styles.noPlanText}>{t('workout.noPlan')}</Text>
            <Button
              title={t('workout.generateAIPlan')}
              onPress={handleGeneratePlan}
              loading={generating}
              icon={<Ionicons name="flash-outline" size={18} color={COLORS.text} />}
            />
          </Card>
        )}

        {/* Exercise Library */}
        <Text style={styles.sectionTitle}>{t('workout.exerciseLibrary')}</Text>
        <Card
          style={styles.libraryCard}
          onPress={() => navigation.navigate('ExerciseLibrary')}
        >
          <View style={styles.libraryContent}>
            <Ionicons name="search-outline" size={24} color={COLORS.accent} />
            <View style={styles.libraryText}>
              <Text style={styles.libraryTitle}>{t('workout.browseExercises')}</Text>
              <Text style={styles.libraryDesc}>{t('workout.exerciseLibraryDesc')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textTertiary} />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONTS.sizes.title,
    fontWeight: '900',
    color: COLORS.text,
  },
  scheduleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
  },
  planCard: {
    marginBottom: SPACING.lg,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  planName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
  },
  planDesc: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    gap: 2,
  },
  aiBadgeText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '800',
    color: COLORS.text,
  },
  planMeta: {
    flexDirection: 'row',
    gap: SPACING.lg,
    marginBottom: SPACING.md,
  },
  planMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  planMetaText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textTertiary,
  },
  workoutDay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  workoutDayName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  workoutDayExercises: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textTertiary,
  },
  noPlanCard: {
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  noPlanText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  libraryCard: {
    marginBottom: SPACING.lg,
  },
  libraryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  libraryText: {
    flex: 1,
  },
  libraryTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  libraryDesc: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
