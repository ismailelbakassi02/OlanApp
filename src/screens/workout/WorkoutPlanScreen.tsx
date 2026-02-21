import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useWorkoutStore, useAuthStore } from '../../store/useStore';
import { generateWorkoutPlan } from '../../api/blackbox';
import { WorkoutPlan, PlannedWorkout } from '../../types';

export default function WorkoutPlanScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { currentPlan, setCurrentPlan } = useWorkoutStore();
  const { profile } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleGeneratePlan = async () => {
    setLoading(true);
    try {
      const response = await generateWorkoutPlan(profile || {});
      // Parse AI response
      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const plan: WorkoutPlan = {
            id: `plan-${Date.now()}`,
            userId: '',
            name: parsed.planName || 'AI Workout Plan',
            description: parsed.description || '',
            duration: parsed.duration || '4 weeks',
            daysPerWeek: parsed.daysPerWeek || 4,
            workouts: (parsed.workouts || []).map((w: any, idx: number) => ({
              id: `workout-${Date.now()}-${idx}`,
              planId: `plan-${Date.now()}`,
              dayOfWeek: w.day?.toLowerCase() || 'monday',
              name: w.name || `Day ${idx + 1}`,
              exercises: (w.exercises || []).map((e: any, eIdx: number) => ({
                id: `ex-${Date.now()}-${eIdx}`,
                workoutId: `workout-${Date.now()}-${idx}`,
                exerciseId: '',
                sets: e.sets || 3,
                reps: e.reps || '10',
                weight: e.weight,
                restSeconds: e.restSeconds || 90,
                notes: e.notes || '',
                order: eIdx,
              })),
              estimatedDuration: parseInt(w.estimatedDuration) || 60,
              order: idx,
            })),
            createdAt: new Date().toISOString(),
            isActive: true,
            generatedByAI: true,
          };
          setCurrentPlan(plan);
        }
      } catch (parseErr) {
        console.error('Parse error:', parseErr);
      }
    } catch (err) {
      console.error('Plan generation error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeArea>
      <ScrollView style={s.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={s.title}>{t('workout.plan')}</Text>
        </View>

        {/* No Plan */}
        {!currentPlan && !loading && (
          <Card style={s.emptyCard}>
            <Ionicons name="document-text-outline" size={48} color={COLORS.accent} />
            <Text style={s.emptyTitle}>{t('workout.noPlan')}</Text>
            <Text style={s.emptyDesc}>{t('workout.noPlanDesc')}</Text>
            <Button
              title={t('workout.generatePlan')}
              onPress={handleGeneratePlan}
              style={{ marginTop: SPACING.md }}
            />
          </Card>
        )}

        {loading && (
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.accent} />
            <Text style={s.loadingText}>{t('workout.generatingPlan')}</Text>
          </View>
        )}

        {/* Plan View */}
        {currentPlan && (
          <>
            <Card style={s.planHeader}>
              <Text style={s.planName}>{currentPlan.name}</Text>
              <Text style={s.planMeta}>
                {currentPlan.duration} | {currentPlan.daysPerWeek} {t('workout.daysWeek')}
              </Text>
              {currentPlan.description ? (
                <Text style={s.planDesc}>{currentPlan.description}</Text>
              ) : null}
            </Card>

            {/* Workouts */}
            {currentPlan.workouts.map((workout: PlannedWorkout, wIdx: number) => (
              <Card key={workout.id} style={s.workoutCard}>
                <View style={s.workoutHeader}>
                  <View style={s.dayBadge}>
                    <Text style={s.dayBadgeText}>{wIdx + 1}</Text>
                  </View>
                  <View style={s.workoutInfo}>
                    <Text style={s.workoutName}>{workout.name}</Text>
                    <Text style={s.workoutMeta}>
                      {workout.exercises.length} {t('workout.exercises')} | ~{workout.estimatedDuration}min
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={s.startBtn}
                    onPress={() => navigation.navigate('ActiveWorkout', { workout })}
                  >
                    <Ionicons name="play" size={16} color={COLORS.text} />
                  </TouchableOpacity>
                </View>

                {/* Exercises */}
                {workout.exercises.map((exercise, eIdx) => (
                  <View key={exercise.id} style={s.exerciseRow}>
                    <Text style={s.exerciseOrder}>{eIdx + 1}</Text>
                    <View style={s.exerciseInfo}>
                      <Text style={s.exerciseName}>{exercise.exerciseId || `Exercise ${eIdx + 1}`}</Text>
                      <Text style={s.exerciseSets}>
                        {exercise.sets} x {exercise.reps}
                        {exercise.weight ? ` @ ${exercise.weight}kg` : ''}
                      </Text>
                    </View>
                    <Text style={s.exerciseRest}>{exercise.restSeconds}s</Text>
                  </View>
                ))}
              </Card>
            ))}

            {/* Regenerate */}
            <TouchableOpacity style={s.regenerateBtn} onPress={handleGeneratePlan}>
              <Ionicons name="refresh-outline" size={18} color={COLORS.accent} />
              <Text style={s.regenerateText}>{t('workout.regenerate')}</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={{ height: SPACING.huge }} />
      </ScrollView>
    </SafeArea>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: SPACING.xl },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.lg },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.backgroundCard, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: FONTS.sizes.xl, fontWeight: '900', color: COLORS.text },
  emptyCard: { alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING.xl },
  emptyTitle: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.text },
  emptyDesc: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', paddingHorizontal: SPACING.lg },
  loadingContainer: { alignItems: 'center', paddingVertical: SPACING.xxxl, gap: SPACING.md },
  loadingText: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
  planHeader: { marginBottom: SPACING.lg },
  planName: { fontSize: FONTS.sizes.xl, fontWeight: '900', color: COLORS.text, marginBottom: SPACING.xs },
  planMeta: { fontSize: FONTS.sizes.sm, color: COLORS.accent, fontWeight: '600' },
  planDesc: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: SPACING.sm },
  workoutCard: { marginBottom: SPACING.md },
  workoutHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.md },
  dayBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center' },
  dayBadgeText: { fontSize: FONTS.sizes.md, fontWeight: '900', color: COLORS.text },
  workoutInfo: { flex: 1 },
  workoutName: { fontSize: FONTS.sizes.md, fontWeight: '800', color: COLORS.text },
  workoutMeta: { fontSize: FONTS.sizes.sm, color: COLORS.textTertiary },
  startBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center' },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.border },
  exerciseOrder: { width: 20, fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textTertiary, textAlign: 'center' },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.text, textTransform: 'capitalize' },
  exerciseSets: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  exerciseRest: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary },
  regenerateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.xs, paddingVertical: SPACING.lg },
  regenerateText: { fontSize: FONTS.sizes.sm, color: COLORS.accent, fontWeight: '600' },
});
