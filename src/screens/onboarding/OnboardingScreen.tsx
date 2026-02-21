import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import SafeArea from '../../components/SafeArea';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useAuthStore } from '../../store/useStore';
import { FitnessGoal, Equipment, DayOfWeek } from '../../types';

const TOTAL_STEPS = 6;

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const { setProfile, setIsOnboarded, user } = useAuthStore();
  const [step, setStep] = useState(0);

  // Form state
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [fitnessLevel, setFitnessLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [goals, setGoals] = useState<FitnessGoal[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [sessionDuration, setSessionDuration] = useState(60);
  const [preferredDays, setPreferredDays] = useState<DayOfWeek[]>([]);
  const [injuries, setInjuries] = useState('');
  const [ramadanMode, setRamadanMode] = useState(false);

  const toggleGoal = (goal: FitnessGoal) => {
    setGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const toggleEquipment = (eq: Equipment) => {
    setEquipment(prev =>
      prev.includes(eq) ? prev.filter(e => e !== eq) : [...prev, eq]
    );
  };

  const toggleDay = (day: DayOfWeek) => {
    setPreferredDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS - 1) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleComplete = () => {
    if (!age || !weight || !height) {
      Alert.alert(t('errors.error'), t('errors.fillAllFields'));
      return;
    }

    const profile = {
      id: Date.now().toString(),
      userId: user?.id || '',
      age: parseInt(age),
      gender,
      weight: parseFloat(weight),
      height: parseFloat(height),
      fitnessLevel,
      goals,
      equipment,
      daysPerWeek,
      sessionDuration,
      preferredDays,
      injuries,
      ramadanMode,
      prayerTimes: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setProfile(profile);
    setIsOnboarded(true);
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return renderGenderAge();
      case 1:
        return renderBodyInfo();
      case 2:
        return renderFitnessLevel();
      case 3:
        return renderGoals();
      case 4:
        return renderEquipment();
      case 5:
        return renderSchedule();
      default:
        return null;
    }
  };

  const renderGenderAge = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>{t('onboarding.genderAge')}</Text>
      <Text style={styles.stepDescription}>{t('onboarding.genderAgeDesc')}</Text>

      <Text style={styles.sectionLabel}>{t('onboarding.gender')}</Text>
      <View style={styles.optionRow}>
        <TouchableOpacity
          style={[styles.optionCard, gender === 'male' && styles.optionCardSelected]}
          onPress={() => setGender('male')}
        >
          <Ionicons name="male" size={28} color={gender === 'male' ? COLORS.accent : COLORS.textSecondary} />
          <Text style={[styles.optionText, gender === 'male' && styles.optionTextSelected]}>
            {t('onboarding.male')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.optionCard, gender === 'female' && styles.optionCardSelected]}
          onPress={() => setGender('female')}
        >
          <Ionicons name="female" size={28} color={gender === 'female' ? COLORS.accent : COLORS.textSecondary} />
          <Text style={[styles.optionText, gender === 'female' && styles.optionTextSelected]}>
            {t('onboarding.female')}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionLabel}>{t('onboarding.age')}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={age}
          onChangeText={setAge}
          placeholder="25"
          placeholderTextColor={COLORS.textTertiary}
          keyboardType="numeric"
        />
        <Text style={styles.inputUnit}>{t('onboarding.years')}</Text>
      </View>
    </View>
  );

  const renderBodyInfo = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>{t('onboarding.bodyInfo')}</Text>
      <Text style={styles.stepDescription}>{t('onboarding.bodyInfoDesc')}</Text>

      <Text style={styles.sectionLabel}>{t('onboarding.weight')}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={weight}
          onChangeText={setWeight}
          placeholder="75"
          placeholderTextColor={COLORS.textTertiary}
          keyboardType="numeric"
        />
        <Text style={styles.inputUnit}>kg</Text>
      </View>

      <Text style={styles.sectionLabel}>{t('onboarding.height')}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={height}
          onChangeText={setHeight}
          placeholder="175"
          placeholderTextColor={COLORS.textTertiary}
          keyboardType="numeric"
        />
        <Text style={styles.inputUnit}>cm</Text>
      </View>

      <Text style={styles.sectionLabel}>{t('onboarding.injuries')}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={[styles.input, { height: 80, textAlignVertical: 'top', paddingTop: SPACING.sm }]}
          value={injuries}
          onChangeText={setInjuries}
          placeholder={t('onboarding.injuriesPlaceholder')}
          placeholderTextColor={COLORS.textTertiary}
          multiline
        />
      </View>
    </View>
  );

  const renderFitnessLevel = () => {
    const levels = [
      { id: 'beginner' as const, icon: 'walk-outline' as const },
      { id: 'intermediate' as const, icon: 'bicycle-outline' as const },
      { id: 'advanced' as const, icon: 'barbell-outline' as const },
    ];

    return (
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>{t('onboarding.fitnessLevel')}</Text>
        <Text style={styles.stepDescription}>{t('onboarding.fitnessLevelDesc')}</Text>

        <View style={styles.levelCards}>
          {levels.map((level) => (
            <TouchableOpacity
              key={level.id}
              style={[styles.levelCard, fitnessLevel === level.id && styles.levelCardSelected]}
              onPress={() => setFitnessLevel(level.id)}
            >
              <Ionicons
                name={level.icon}
                size={32}
                color={fitnessLevel === level.id ? COLORS.accent : COLORS.textSecondary}
              />
              <Text style={[styles.levelTitle, fitnessLevel === level.id && styles.levelTitleSelected]}>
                {t(`onboarding.${level.id}`)}
              </Text>
              <Text style={styles.levelDesc}>{t(`onboarding.${level.id}Desc`)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderGoals = () => {
    const goalOptions: { id: FitnessGoal; icon: keyof typeof Ionicons.glyphMap }[] = [
      { id: 'loseWeight', icon: 'trending-down-outline' },
      { id: 'gainMuscle', icon: 'barbell-outline' },
      { id: 'getStronger', icon: 'fitness-outline' },
      { id: 'improveEndurance', icon: 'heart-outline' },
      { id: 'stayHealthy', icon: 'leaf-outline' },
      { id: 'bodyRecomposition', icon: 'body-outline' },
    ];

    return (
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>{t('onboarding.goals')}</Text>
        <Text style={styles.stepDescription}>{t('onboarding.goalsDesc')}</Text>

        <View style={styles.goalGrid}>
          {goalOptions.map((goal) => (
            <TouchableOpacity
              key={goal.id}
              style={[styles.goalCard, goals.includes(goal.id) && styles.goalCardSelected]}
              onPress={() => toggleGoal(goal.id)}
            >
              <Ionicons
                name={goal.icon}
                size={24}
                color={goals.includes(goal.id) ? COLORS.accent : COLORS.textSecondary}
              />
              <Text style={[styles.goalText, goals.includes(goal.id) && styles.goalTextSelected]}>
                {t(`onboarding.goal_${goal.id}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderEquipment = () => {
    const equipmentOptions: { id: Equipment; icon: keyof typeof Ionicons.glyphMap }[] = [
      { id: 'fullGym', icon: 'business-outline' },
      { id: 'homeGym', icon: 'home-outline' },
      { id: 'dumbbellsOnly', icon: 'barbell-outline' },
      { id: 'bodyweight', icon: 'body-outline' },
      { id: 'resistanceBands', icon: 'resize-outline' },
      { id: 'kettlebells', icon: 'ellipse-outline' },
      { id: 'machines', icon: 'cog-outline' },
    ];

    return (
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>{t('onboarding.equipment')}</Text>
        <Text style={styles.stepDescription}>{t('onboarding.equipmentDesc')}</Text>

        <View style={styles.goalGrid}>
          {equipmentOptions.map((eq) => (
            <TouchableOpacity
              key={eq.id}
              style={[styles.goalCard, equipment.includes(eq.id) && styles.goalCardSelected]}
              onPress={() => toggleEquipment(eq.id)}
            >
              <Ionicons
                name={eq.icon}
                size={24}
                color={equipment.includes(eq.id) ? COLORS.accent : COLORS.textSecondary}
              />
              <Text style={[styles.goalText, equipment.includes(eq.id) && styles.goalTextSelected]}>
                {t(`onboarding.eq_${eq.id}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Ramadan Mode */}
        <TouchableOpacity
          style={[styles.ramadanToggle, ramadanMode && styles.ramadanToggleActive]}
          onPress={() => setRamadanMode(!ramadanMode)}
        >
          <Ionicons
            name="moon-outline"
            size={20}
            color={ramadanMode ? COLORS.accent : COLORS.textSecondary}
          />
          <Text style={[styles.ramadanText, ramadanMode && styles.ramadanTextActive]}>
            {t('onboarding.ramadanMode')}
          </Text>
          <View style={[styles.toggle, ramadanMode && styles.toggleActive]}>
            <View style={[styles.toggleDot, ramadanMode && styles.toggleDotActive]} />
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const renderSchedule = () => {
    const days: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const durations = [30, 45, 60, 90];

    return (
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>{t('onboarding.schedule')}</Text>
        <Text style={styles.stepDescription}>{t('onboarding.scheduleDesc')}</Text>

        <Text style={styles.sectionLabel}>{t('onboarding.daysPerWeek')}</Text>
        <View style={styles.numberRow}>
          {[2, 3, 4, 5, 6].map((num) => (
            <TouchableOpacity
              key={num}
              style={[styles.numberButton, daysPerWeek === num && styles.numberButtonSelected]}
              onPress={() => setDaysPerWeek(num)}
            >
              <Text style={[styles.numberText, daysPerWeek === num && styles.numberTextSelected]}>
                {num}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>{t('onboarding.sessionDuration')}</Text>
        <View style={styles.numberRow}>
          {durations.map((dur) => (
            <TouchableOpacity
              key={dur}
              style={[styles.durationButton, sessionDuration === dur && styles.numberButtonSelected]}
              onPress={() => setSessionDuration(dur)}
            >
              <Text style={[styles.numberText, sessionDuration === dur && styles.numberTextSelected]}>
                {dur} min
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>{t('onboarding.preferredDays')}</Text>
        <View style={styles.daysRow}>
          {days.map((day) => (
            <TouchableOpacity
              key={day}
              style={[styles.dayButton, preferredDays.includes(day) && styles.dayButtonSelected]}
              onPress={() => toggleDay(day)}
            >
              <Text style={[styles.dayText, preferredDays.includes(day) && styles.dayTextSelected]}>
                {t(`onboarding.day_${day}`).substring(0, 3)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeArea>
      <View style={styles.container}>
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${((step + 1) / TOTAL_STEPS) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>{step + 1}/{TOTAL_STEPS}</Text>
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderStep()}
        </ScrollView>

        {/* Navigation */}
        <View style={styles.navigation}>
          {step > 0 && (
            <Button
              title={t('onboarding.back')}
              onPress={handleBack}
              variant="outline"
              size="medium"
              fullWidth={false}
              style={{ flex: 1, marginRight: SPACING.sm }}
            />
          )}
          <Button
            title={step === TOTAL_STEPS - 1 ? t('onboarding.complete') : t('onboarding.next')}
            onPress={handleNext}
            variant="primary"
            size="medium"
            style={{ flex: step > 0 ? 1 : undefined }}
          />
        </View>
      </View>
    </SafeArea>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.accent,
    borderRadius: 2,
  },
  progressText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  stepContent: {
    gap: SPACING.lg,
  },
  stepTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '900',
    color: COLORS.text,
  },
  stepDescription: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  sectionLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: SPACING.sm,
  },
  optionRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  optionCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: SPACING.sm,
  },
  optionCardSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.backgroundElevated,
  },
  optionText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  optionTextSelected: {
    color: COLORS.accent,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    flex: 1,
    fontSize: FONTS.sizes.lg,
    color: COLORS.text,
    fontWeight: '600',
  },
  inputUnit: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textTertiary,
    fontWeight: '600',
  },
  levelCards: {
    gap: SPACING.md,
  },
  levelCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: SPACING.xs,
  },
  levelCardSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.backgroundElevated,
  },
  levelTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  levelTitleSelected: {
    color: COLORS.accent,
  },
  levelDesc: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textTertiary,
    lineHeight: 18,
  },
  goalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  goalCard: {
    width: '48%',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  goalCardSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.backgroundElevated,
  },
  goalText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  goalTextSelected: {
    color: COLORS.accent,
  },
  ramadanToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  ramadanToggleActive: {
    borderColor: COLORS.accent,
  },
  ramadanText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  ramadanTextActive: {
    color: COLORS.accent,
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.border,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: COLORS.accent,
  },
  toggleDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.textSecondary,
  },
  toggleDotActive: {
    backgroundColor: COLORS.text,
    alignSelf: 'flex-end',
  },
  numberRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  numberButton: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  numberButtonSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.backgroundElevated,
  },
  durationButton: {
    paddingHorizontal: SPACING.md,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  numberText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  numberTextSelected: {
    color: COLORS.accent,
  },
  daysRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  dayButton: {
    flex: 1,
    height: 44,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  dayButtonSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.backgroundElevated,
  },
  dayText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  dayTextSelected: {
    color: COLORS.accent,
  },
  navigation: {
    flexDirection: 'row',
    paddingVertical: SPACING.lg,
  },
});
