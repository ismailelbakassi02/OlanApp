import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useNutritionStore } from '../../store/useStore';

const QUICK_ADD_OPTIONS = [100, 200, 250, 330, 500, 750];

export default function WaterTrackerScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { todayWater, waterGoal, addWater, setTodayWater } = useNutritionStore();

  const waterPercent = waterGoal > 0 ? Math.min((todayWater / waterGoal) * 100, 100) : 0;
  const remaining = Math.max(waterGoal - todayWater, 0);
  const glasses = Math.floor(todayWater / 250); // 250ml per glass

  const handleAddWater = (amount: number) => {
    addWater(amount);
  };

  const handleReset = () => {
    setTodayWater(0);
  };

  return (
    <SafeArea>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('nutrition.waterTracker')}</Text>
        </View>

        {/* Water Circle */}
        <View style={styles.circleContainer}>
          <View style={styles.outerCircle}>
            <View style={[styles.waterFill, { height: `${waterPercent}%` }]} />
            <View style={styles.circleContent}>
              <Ionicons name="water" size={32} color={COLORS.water} />
              <Text style={styles.waterAmount}>{(todayWater / 1000).toFixed(1)}L</Text>
              <Text style={styles.waterGoalText}>/ {(waterGoal / 1000).toFixed(1)}L</Text>
              <Text style={styles.waterPercent}>{Math.round(waterPercent)}%</Text>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Ionicons name="water-outline" size={20} color={COLORS.water} />
            <Text style={styles.statValue}>{glasses}</Text>
            <Text style={styles.statLabel}>{t('nutrition.glasses')}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="arrow-down-outline" size={20} color={COLORS.accent} />
            <Text style={styles.statValue}>{(remaining / 1000).toFixed(1)}L</Text>
            <Text style={styles.statLabel}>{t('nutrition.remaining')}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.success} />
            <Text style={styles.statValue}>{todayWater}ml</Text>
            <Text style={styles.statLabel}>{t('nutrition.consumed')}</Text>
          </Card>
        </View>

        {/* Quick Add */}
        <Text style={styles.sectionTitle}>{t('nutrition.quickAdd')}</Text>
        <View style={styles.quickAddGrid}>
          {QUICK_ADD_OPTIONS.map((amount) => (
            <TouchableOpacity
              key={amount}
              style={styles.quickAddBtn}
              onPress={() => handleAddWater(amount)}
            >
              <Ionicons name="water" size={18} color={COLORS.water} />
              <Text style={styles.quickAddText}>{amount}ml</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Custom Add */}
        <Card style={styles.customCard}>
          <Text style={styles.customTitle}>{t('nutrition.customAmount')}</Text>
          <View style={styles.customRow}>
            {[50, 100, 150].map((inc) => (
              <TouchableOpacity
                key={inc}
                style={styles.customBtn}
                onPress={() => handleAddWater(inc)}
              >
                <Text style={styles.customBtnText}>+{inc}ml</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Reset */}
        <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
          <Ionicons name="refresh-outline" size={18} color={COLORS.error} />
          <Text style={styles.resetText}>{t('nutrition.resetWater')}</Text>
        </TouchableOpacity>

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
    fontSize: FONTS.sizes.xl,
    fontWeight: '900',
    color: COLORS.text,
  },
  circleContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  outerCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.backgroundCard,
    borderWidth: 3,
    borderColor: COLORS.water + '40',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  waterFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.water + '30',
  },
  circleContent: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waterAmount: {
    fontSize: FONTS.sizes.hero,
    fontWeight: '900',
    color: COLORS.text,
    marginTop: SPACING.xs,
  },
  waterGoalText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textTertiary,
  },
  waterPercent: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.water,
    marginTop: SPACING.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
  },
  statValue: {
    fontSize: FONTS.sizes.md,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  quickAddGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  quickAddBtn: {
    width: '31%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.water + '15',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.water + '30',
  },
  quickAddText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.water,
  },
  customCard: {
    marginBottom: SPACING.lg,
  },
  customTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  customRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  customBtn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.backgroundElevated,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  customBtnText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.accent,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
  },
  resetText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.error,
    fontWeight: '600',
  },
});
