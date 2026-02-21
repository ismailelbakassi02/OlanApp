import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useWorkoutStore, useGamificationStore } from '../../store/useStore';

interface ActiveSet {
  id: string;
  setNumber: number;
  weight: string;
  reps: string;
  rpe: string;
  completed: boolean;
}

interface ActiveExercise {
  id: string;
  name: string;
  sets: ActiveSet[];
  notes: string;
}

export default function ActiveWorkoutScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { currentPlan, setIsWorkoutActive, clearActiveSession } = useWorkoutStore();
  const { addXP } = useGamificationStore();

  const [exercises, setExercises] = useState<ActiveExercise[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [restTimer, setRestTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const restRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Initialize with plan exercises or empty
    if (currentPlan?.workouts?.[0]?.exercises) {
      const planExercises = currentPlan.workouts[0].exercises.map((ex: any, idx: number) => ({
        id: `ex-${idx}`,
        name: ex.name || `Exercise ${idx + 1}`,
        sets: Array.from({ length: ex.sets || 3 }, (_, i) => ({
          id: `set-${idx}-${i}`,
          setNumber: i + 1,
          weight: '',
          reps: ex.reps?.toString() || '10',
          rpe: '',
          completed: false,
        })),
        notes: '',
      }));
      setExercises(planExercises);
    } else {
      // Start with one empty exercise
      setExercises([{
        id: 'ex-0',
        name: '',
        sets: [{ id: 'set-0-0', setNumber: 1, weight: '', reps: '10', rpe: '', completed: false }],
        notes: '',
      }]);
    }

    setIsWorkoutActive(true);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (restRef.current) clearInterval(restRef.current);
    };
  }, []);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const startRestTimer = (seconds: number = 90) => {
    setRestTimer(seconds);
    setIsResting(true);
    if (restRef.current) clearInterval(restRef.current);
    restRef.current = setInterval(() => {
      setRestTimer(prev => {
        if (prev <= 1) {
          if (restRef.current) clearInterval(restRef.current);
          setIsResting(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const toggleSetComplete = (exIdx: number, setIdx: number) => {
    const updated = [...exercises];
    updated[exIdx].sets[setIdx].completed = !updated[exIdx].sets[setIdx].completed;
    setExercises(updated);

    if (updated[exIdx].sets[setIdx].completed) {
      startRestTimer(90);
    }
  };

  const updateSet = (exIdx: number, setIdx: number, field: keyof ActiveSet, value: string) => {
    const updated = [...exercises];
    (updated[exIdx].sets[setIdx] as any)[field] = value;
    setExercises(updated);
  };

  const addSet = (exIdx: number) => {
    const updated = [...exercises];
    const newSetNum = updated[exIdx].sets.length + 1;
    updated[exIdx].sets.push({
      id: `set-${exIdx}-${newSetNum}`,
      setNumber: newSetNum,
      weight: updated[exIdx].sets[updated[exIdx].sets.length - 1]?.weight || '',
      reps: updated[exIdx].sets[updated[exIdx].sets.length - 1]?.reps || '10',
      rpe: '',
      completed: false,
    });
    setExercises(updated);
  };

  const addExercise = () => {
    const newIdx = exercises.length;
    setExercises([...exercises, {
      id: `ex-${newIdx}`,
      name: '',
      sets: [{ id: `set-${newIdx}-0`, setNumber: 1, weight: '', reps: '10', rpe: '', completed: false }],
      notes: '',
    }]);
  };

  const finishWorkout = () => {
    const completedSets = exercises.reduce((sum, ex) => sum + ex.sets.filter(s => s.completed).length, 0);
    const totalSets = exercises.reduce((sum, ex) => sum + ex.sets.length, 0);

    Alert.alert(
      t('workout.finishWorkout'),
      `${completedSets}/${totalSets} ${t('workout.setsCompleted')}`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('workout.finish'),
          onPress: () => {
            setIsWorkoutActive(false);
            addXP(completedSets * 10 + 50); // XP for workout
            clearActiveSession();
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <SafeArea>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => {
            Alert.alert(t('workout.discardWorkout'), t('workout.discardConfirm'), [
              { text: t('common.cancel'), style: 'cancel' },
              { text: t('workout.discard'), style: 'destructive', onPress: () => { setIsWorkoutActive(false); navigation.goBack(); } },
            ]);
          }}>
            <Ionicons name="close" size={28} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.timerContainer}>
            <Ionicons name="time-outline" size={18} color={COLORS.accent} />
            <Text style={styles.timerText}>{formatTime(elapsedTime)}</Text>
          </View>

          <Button title={t('workout.finish')} onPress={finishWorkout} size="small" />
        </View>

        {/* Rest Timer */}
        {isResting && (
          <View style={styles.restBanner}>
            <Ionicons name="hourglass-outline" size={20} color={COLORS.text} />
            <Text style={styles.restText}>{t('workout.rest')}: {formatTime(restTimer)}</Text>
            <TouchableOpacity onPress={() => { setIsResting(false); if (restRef.current) clearInterval(restRef.current); }}>
              <Text style={styles.skipRest}>{t('workout.skip')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Exercises */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {exercises.map((exercise, exIdx) => (
            <Card key={exercise.id} style={styles.exerciseCard}>
              <TextInput
                style={styles.exerciseName}
                value={exercise.name}
                onChangeText={(text) => {
                  const updated = [...exercises];
                  updated[exIdx].name = text;
                  setExercises(updated);
                }}
                placeholder={t('workout.exerciseName')}
                placeholderTextColor={COLORS.textTertiary}
              />

              {/* Set Headers */}
              <View style={styles.setHeader}>
                <Text style={[styles.setHeaderText, { width: 36 }]}>{t('workout.set')}</Text>
                <Text style={[styles.setHeaderText, { flex: 1 }]}>{t('workout.weight')}</Text>
                <Text style={[styles.setHeaderText, { flex: 1 }]}>{t('workout.reps')}</Text>
                <Text style={[styles.setHeaderText, { flex: 1 }]}>RPE</Text>
                <View style={{ width: 36 }} />
              </View>

              {/* Sets */}
              {exercise.sets.map((set, setIdx) => (
                <View key={set.id} style={[styles.setRow, set.completed && styles.setRowCompleted]}>
                  <Text style={[styles.setNumber, set.completed && styles.setNumberCompleted]}>{set.setNumber}</Text>
                  <TextInput
                    style={[styles.setInput, set.completed && styles.setInputCompleted]}
                    value={set.weight}
                    onChangeText={(v) => updateSet(exIdx, setIdx, 'weight', v)}
                    placeholder="0"
                    placeholderTextColor={COLORS.textTertiary}
                    keyboardType="numeric"
                  />
                  <TextInput
                    style={[styles.setInput, set.completed && styles.setInputCompleted]}
                    value={set.reps}
                    onChangeText={(v) => updateSet(exIdx, setIdx, 'reps', v)}
                    placeholder="10"
                    placeholderTextColor={COLORS.textTertiary}
                    keyboardType="numeric"
                  />
                  <TextInput
                    style={[styles.setInput, set.completed && styles.setInputCompleted]}
                    value={set.rpe}
                    onChangeText={(v) => updateSet(exIdx, setIdx, 'rpe', v)}
                    placeholder="7"
                    placeholderTextColor={COLORS.textTertiary}
                    keyboardType="numeric"
                  />
                  <TouchableOpacity
                    style={[styles.checkButton, set.completed && styles.checkButtonCompleted]}
                    onPress={() => toggleSetComplete(exIdx, setIdx)}
                  >
                    <Ionicons
                      name={set.completed ? 'checkmark' : 'checkmark-outline'}
                      size={18}
                      color={set.completed ? COLORS.text : COLORS.textTertiary}
                    />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Add Set */}
              <TouchableOpacity style={styles.addSetBtn} onPress={() => addSet(exIdx)}>
                <Ionicons name="add" size={16} color={COLORS.accent} />
                <Text style={styles.addSetText}>{t('workout.addSet')}</Text>
              </TouchableOpacity>

              {/* Notes */}
              <TextInput
                style={styles.notesInput}
                value={exercise.notes}
                onChangeText={(text) => {
                  const updated = [...exercises];
                  updated[exIdx].notes = text;
                  setExercises(updated);
                }}
                placeholder={t('workout.notes')}
                placeholderTextColor={COLORS.textTertiary}
                multiline
              />
            </Card>
          ))}

          {/* Add Exercise */}
          <TouchableOpacity style={styles.addExerciseBtn} onPress={addExercise}>
            <Ionicons name="add-circle-outline" size={24} color={COLORS.accent} />
            <Text style={styles.addExerciseText}>{t('workout.addExercise')}</Text>
          </TouchableOpacity>

          <View style={{ height: SPACING.huge }} />
        </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  timerText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
    fontVariant: ['tabular-nums'],
  },
  restBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    marginHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  restText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  skipRest: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.text,
    textDecorationLine: 'underline',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  exerciseCard: {
    marginBottom: SPACING.md,
  },
  exerciseName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textTransform: 'capitalize',
  },
  setHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  setHeaderText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  setRowCompleted: {
    opacity: 0.7,
  },
  setNumber: {
    width: 36,
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  setNumberCompleted: {
    color: COLORS.success,
  },
  setInput: {
    flex: 1,
    height: 40,
    backgroundColor: COLORS.backgroundElevated,
    borderRadius: BORDER_RADIUS.sm,
    textAlign: 'center',
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  setInputCompleted: {
    backgroundColor: COLORS.success + '10',
    borderColor: COLORS.success + '30',
  },
  checkButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  checkButtonCompleted: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  addSetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.xs,
  },
  addSetText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.accent,
    fontWeight: '600',
  },
  notesInput: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
    marginTop: SPACING.sm,
    minHeight: 30,
  },
  addExerciseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
    borderStyle: 'dashed',
  },
  addExerciseText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.accent,
    fontWeight: '700',
  },
});
