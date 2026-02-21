import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useAuthStore, useGamificationStore, useNutritionStore, useWorkoutStore } from '../../store/useStore';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { user, profile } = useAuthStore();
  const { streak, level } = useGamificationStore();
  const { todayWater, waterGoal, todayMeals, calorieGoal } = useNutritionStore();
  const { currentPlan, gymSchedule } = useWorkoutStore();

  const todayCalories = todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const waterPercent = waterGoal > 0 ? Math.min((todayWater / waterGoal) * 100, 100) : 0;
  const caloriePercent = calorieGoal > 0 ? Math.min((todayCalories / calorieGoal) * 100, 100) : 0;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('home.goodMorning');
    if (hour < 18) return t('home.goodAfternoon');
    return t('home.goodEvening');
  };

  return (
    <SafeArea>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{greeting()}</Text>
            <Text style={styles.userName}>{user?.fullName || 'User'}</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.navigate('Gamification')}
            >
              <Ionicons name="trophy-outline" size={22} color={COLORS.accent} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.navigate('Settings')}
            >
              <Ionicons name="settings-outline" size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Streak & Level */}
        <Card style={styles.streakCard}>
          <View style={styles.streakRow}>
            <View style={styles.streakItem}>
              <Ionicons name="flame-outline" size={24} color={COLORS.accent} />
              <Text style={styles.streakNumber}>{streak?.currentStreak || 0}</Text>
              <Text style={styles.streakLabel}>{t('home.dayStreak')}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.streakItem}>
              <Ionicons name="star-outline" size={24} color={COLORS.gold} />
              <Text style={styles.streakNumber}>{level.level}</Text>
              <Text style={styles.streakLabel}>{level.title}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.streakItem}>
              <Ionicons name="flash-outline" size={24} color={COLORS.info} />
              <Text style={styles.streakNumber}>{level.currentXP}</Text>
              <Text style={styles.streakLabel}>XP</Text>
            </View>
          </View>
        </Card>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>{t('home.quickActions')}</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Workout', { screen: 'ActiveWorkout' })}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.accent + '20' }]}>
              <Ionicons name="barbell-outline" size={24} color={COLORS.accent} />
            </View>
            <Text style={styles.quickActionText}>{t('home.startWorkout')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Nutrition', { screen: 'MealCamera' })}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.calories + '20' }]}>
              <Ionicons name="camera-outline" size={24} color={COLORS.calories} />
            </View>
            <Text style={styles.quickActionText}>{t('home.scanMeal')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Nutrition', { screen: 'WaterTracker' })}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.water + '20' }]}>
              <Ionicons name="water-outline" size={24} color={COLORS.water} />
            </View>
            <Text style={styles.quickActionText}>{t('home.logWater')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Coach')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.info + '20' }]}>
              <Ionicons name="chatbubble-outline" size={24} color={COLORS.info} />
            </View>
            <Text style={styles.quickActionText}>{t('home.askCoach')}</Text>
          </TouchableOpacity>
        </View>

        {/* Today's Progress */}
        <Text style={styles.sectionTitle}>{t('home.todayProgress')}</Text>
        <View style={styles.progressCards}>
          {/* Calories */}
          <Card style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Ionicons name="flame-outline" size={18} color={COLORS.calories} />
              <Text style={styles.progressLabel}>{t('home.calories')}</Text>
            </View>
            <Text style={styles.progressValue}>{todayCalories}</Text>
            <Text style={styles.progressGoal}>/ {calorieGoal} kcal</Text>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${caloriePercent}%`, backgroundColor: COLORS.calories }]} />
            </View>
          </Card>

          {/* Water */}
          <Card style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Ionicons name="water-outline" size={18} color={COLORS.water} />
              <Text style={styles.progressLabel}>{t('home.water')}</Text>
            </View>
            <Text style={styles.progressValue}>{(todayWater / 1000).toFixed(1)}</Text>
            <Text style={styles.progressGoal}>/ {(waterGoal / 1000).toFixed(1)} L</Text>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${waterPercent}%`, backgroundColor: COLORS.water }]} />
            </View>
          </Card>
        </View>

        {/* Today's Workout */}
        <Text style={styles.sectionTitle}>{t('home.todayWorkout')}</Text>
        <Card style={styles.workoutCard} onPress={() => navigation.navigate('Workout')}>
          {currentPlan ? (
            <View>
              <Text style={styles.workoutName}>{currentPlan.name}</Text>
              <Text style={styles.workoutDesc}>{currentPlan.description}</Text>
              <View style={styles.workoutMeta}>
                <View style={styles.workoutMetaItem}>
                  <Ionicons name="time-outline" size={14} color={COLORS.textTertiary} />
                  <Text style={styles.workoutMetaText}>
                    {currentPlan.workouts?.[0]?.estimatedDuration || 60} min
                  </Text>
                </View>
                <View style={styles.workoutMetaItem}>
                  <Ionicons name="list-outline" size={14} color={COLORS.textTertiary} />
                  <Text style={styles.workoutMetaText}>
                    {currentPlan.workouts?.[0]?.exercises?.length || 0} {t('home.exercises')}
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.noWorkout}>
              <Ionicons name="add-circle-outline" size={32} color={COLORS.accent} />
              <Text style={styles.noWorkoutText}>{t('home.generatePlan')}</Text>
            </View>
          )}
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
  headerLeft: {},
  headerRight: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  greeting: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  userName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '900',
    color: COLORS.text,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  streakCard: {
    marginBottom: SPACING.lg,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  streakItem: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  streakNumber: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '900',
    color: COLORS.text,
  },
  streakLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
    fontWeight: '600',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  quickAction: {
    width: (width - SPACING.xl * 2 - SPACING.sm) / 2,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  progressCards: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  progressCard: {
    flex: 1,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  progressLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  progressValue: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '900',
    color: COLORS.text,
  },
  progressGoal: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
    marginBottom: SPACING.sm,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  workoutCard: {
    marginBottom: SPACING.lg,
  },
  workoutName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  workoutDesc: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  workoutMeta: {
    flexDirection: 'row',
    gap: SPACING.lg,
  },
  workoutMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  workoutMetaText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textTertiary,
  },
  noWorkout: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.lg,
  },
  noWorkoutText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.accent,
    fontWeight: '600',
  },
});
