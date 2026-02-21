import React from 'react';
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
import { useNutritionStore } from '../../store/useStore';

const { width } = Dimensions.get('window');

export default function NutritionScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const {
    todayMeals, todayWater, waterGoal,
    calorieGoal, proteinGoal, carbsGoal, fatsGoal,
  } = useNutritionStore();

  const todayCalories = todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const todayProtein = todayMeals.reduce((sum, m) => sum + m.protein, 0);
  const todayCarbs = todayMeals.reduce((sum, m) => sum + m.carbs, 0);
  const todayFats = todayMeals.reduce((sum, m) => sum + m.fats, 0);

  const caloriePercent = calorieGoal > 0 ? Math.min((todayCalories / calorieGoal) * 100, 100) : 0;
  const waterPercent = waterGoal > 0 ? Math.min((todayWater / waterGoal) * 100, 100) : 0;

  const MacroBar = ({ label, current, goal, color }: { label: string; current: number; goal: number; color: string }) => {
    const pct = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
    return (
      <View style={styles.macroItem}>
        <View style={styles.macroHeader}>
          <Text style={styles.macroLabel}>{label}</Text>
          <Text style={styles.macroValue}>{current}g / {goal}g</Text>
        </View>
        <View style={styles.macroBarBg}>
          <View style={[styles.macroBarFill, { width: `${pct}%`, backgroundColor: color }]} />
        </View>
      </View>
    );
  };

  return (
    <SafeArea>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('nutrition.title')}</Text>

        {/* Calorie Summary */}
        <Card style={styles.calorieCard}>
          <View style={styles.calorieCenter}>
            <Text style={styles.calorieNumber}>{todayCalories}</Text>
            <Text style={styles.calorieUnit}>/ {calorieGoal} kcal</Text>
          </View>
          <View style={styles.calorieBarBg}>
            <View style={[styles.calorieBarFill, { width: `${caloriePercent}%` }]} />
          </View>
          <Text style={styles.calorieRemaining}>
            {Math.max(calorieGoal - todayCalories, 0)} kcal {t('nutrition.remaining')}
          </Text>
        </Card>

        {/* Macros */}
        <Card style={styles.macrosCard}>
          <Text style={styles.sectionTitle}>{t('nutrition.macros')}</Text>
          <MacroBar label={t('nutrition.protein')} current={todayProtein} goal={proteinGoal} color={COLORS.protein} />
          <MacroBar label={t('nutrition.carbs')} current={todayCarbs} goal={carbsGoal} color={COLORS.carbs} />
          <MacroBar label={t('nutrition.fats')} current={todayFats} goal={fatsGoal} color={COLORS.fats} />
        </Card>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('MealCamera')}
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.calories + '20' }]}>
              <Ionicons name="camera-outline" size={28} color={COLORS.calories} />
            </View>
            <Text style={styles.actionTitle}>{t('nutrition.scanMeal')}</Text>
            <Text style={styles.actionDesc}>{t('nutrition.scanMealDesc')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('WaterTracker')}
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.water + '20' }]}>
              <Ionicons name="water-outline" size={28} color={COLORS.water} />
            </View>
            <Text style={styles.actionTitle}>{t('nutrition.water')}</Text>
            <Text style={styles.actionDesc}>{(todayWater / 1000).toFixed(1)}L / {(waterGoal / 1000).toFixed(1)}L</Text>
          </TouchableOpacity>
        </View>

        {/* Grocery List */}
        <Card
          style={styles.groceryCard}
          onPress={() => navigation.navigate('GroceryList')}
        >
          <View style={styles.groceryContent}>
            <Ionicons name="cart-outline" size={24} color={COLORS.success} />
            <View style={styles.groceryText}>
              <Text style={styles.groceryTitle}>{t('nutrition.groceryList')}</Text>
              <Text style={styles.groceryDesc}>{t('nutrition.groceryDesc')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textTertiary} />
          </View>
        </Card>

        {/* Today's Meals */}
        <Text style={styles.sectionTitle}>{t('nutrition.todayMeals')}</Text>
        {todayMeals.length > 0 ? (
          todayMeals.map((meal, idx) => (
            <Card key={idx} style={styles.mealCard}>
              <View style={styles.mealHeader}>
                <Text style={styles.mealName}>{meal.name}</Text>
                <Text style={styles.mealCalories}>{meal.calories} kcal</Text>
              </View>
              <View style={styles.mealMacros}>
                <Text style={[styles.mealMacro, { color: COLORS.protein }]}>P: {meal.protein}g</Text>
                <Text style={[styles.mealMacro, { color: COLORS.carbs }]}>C: {meal.carbs}g</Text>
                <Text style={[styles.mealMacro, { color: COLORS.fats }]}>F: {meal.fats}g</Text>
              </View>
            </Card>
          ))
        ) : (
          <Card style={styles.emptyMeals}>
            <Ionicons name="restaurant-outline" size={32} color={COLORS.textTertiary} />
            <Text style={styles.emptyText}>{t('nutrition.noMeals')}</Text>
          </Card>
        )}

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
  title: {
    fontSize: FONTS.sizes.title,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  calorieCard: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  calorieCenter: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  calorieNumber: {
    fontSize: FONTS.sizes.hero,
    fontWeight: '900',
    color: COLORS.text,
  },
  calorieUnit: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textTertiary,
  },
  calorieBarBg: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    marginBottom: SPACING.sm,
  },
  calorieBarFill: {
    height: '100%',
    backgroundColor: COLORS.calories,
    borderRadius: 4,
  },
  calorieRemaining: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  macrosCard: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  macroItem: {
    marginBottom: SPACING.sm,
  },
  macroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  macroLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  macroValue: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  macroBarBg: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
  },
  macroBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  quickActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  actionCard: {
    flex: 1,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  actionDesc: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
    textAlign: 'center',
  },
  groceryCard: {
    marginBottom: SPACING.lg,
  },
  groceryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  groceryText: {
    flex: 1,
  },
  groceryTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  groceryDesc: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  mealCard: {
    marginBottom: SPACING.sm,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  mealName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  mealCalories: {
    fontSize: FONTS.sizes.md,
    fontWeight: '800',
    color: COLORS.calories,
  },
  mealMacros: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  mealMacro: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  emptyMeals: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
});
