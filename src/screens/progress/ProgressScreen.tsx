import React, { useState } from 'react';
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
import { LineChart } from 'react-native-chart-kit';
import SafeArea from '../../components/SafeArea';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useProgressStore, useGamificationStore } from '../../store/useStore';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - SPACING.xl * 2 - SPACING.lg * 2;

type TabType = 'strength' | 'body' | 'health';

export default function ProgressScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { bodyMetrics, healthMetrics, personalRecords } = useProgressStore();
  const { level, streak } = useGamificationStore();
  const [activeTab, setActiveTab] = useState<TabType>('strength');

  const chartConfig = {
    backgroundColor: COLORS.backgroundCard,
    backgroundGradientFrom: COLORS.backgroundCard,
    backgroundGradientTo: COLORS.backgroundCard,
    decimalCount: 0,
    color: (opacity = 1) => `rgba(255, 107, 53, ${opacity})`,
    labelColor: () => COLORS.textTertiary,
    style: { borderRadius: 16 },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: COLORS.accent,
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: COLORS.border,
      strokeWidth: 1,
    },
  };

  // Sample data for demo
  const weightData = {
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
    datasets: [{
      data: bodyMetrics.length > 0
        ? bodyMetrics.slice(-6).map(m => m.weight || 0)
        : [80, 79.5, 79.2, 78.8, 78.5, 78],
    }],
  };

  const strengthData = {
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
    datasets: [{
      data: [60, 65, 67.5, 70, 72.5, 75],
    }],
  };

  const moodData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: healthMetrics.length > 0
        ? healthMetrics.slice(-7).map(m => m.mood || 5)
        : [7, 6, 8, 7, 9, 8, 7],
    }],
  };

  const tabs: { key: TabType; label: string; icon: string }[] = [
    { key: 'strength', label: t('progress.strength'), icon: 'barbell-outline' },
    { key: 'body', label: t('progress.body'), icon: 'body-outline' },
    { key: 'health', label: t('progress.health'), icon: 'heart-outline' },
  ];

  const prEntries = Object.entries(personalRecords);

  return (
    <SafeArea>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('progress.title')}</Text>

        {/* Level & Streak Summary */}
        <View style={styles.summaryRow}>
          <Card style={styles.summaryCard}>
            <Ionicons name="trophy-outline" size={20} color={COLORS.warning} />
            <Text style={styles.summaryValue}>{t('progress.level')} {level.level}</Text>
            <Text style={styles.summaryLabel}>{level.currentXP}/{level.xpToNextLevel} XP</Text>
          </Card>
          <Card style={styles.summaryCard}>
            <Ionicons name="flame-outline" size={20} color={COLORS.accent} />
            <Text style={styles.summaryValue}>{streak?.currentStreak || 0}</Text>
            <Text style={styles.summaryLabel}>{t('progress.dayStreak')}</Text>
          </Card>
          <Card style={styles.summaryCard}>
            <Ionicons name="ribbon-outline" size={20} color={COLORS.info} />
            <Text style={styles.summaryValue}>{prEntries.length}</Text>
            <Text style={styles.summaryLabel}>{t('progress.prs')}</Text>
          </Card>
        </View>

        {/* Tabs */}
        <View style={styles.tabRow}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Ionicons
                name={tab.icon as any}
                size={18}
                color={activeTab === tab.key ? COLORS.text : COLORS.textTertiary}
              />
              <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Strength Tab */}
        {activeTab === 'strength' && (
          <>
            <Card style={styles.chartCard}>
              <Text style={styles.chartTitle}>{t('progress.strengthProgress')}</Text>
              <Text style={styles.chartSubtitle}>{t('progress.benchPress')} (kg)</Text>
              <LineChart
                data={strengthData}
                width={CHART_WIDTH}
                height={180}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
                withInnerLines={false}
                withOuterLines={false}
              />
            </Card>

            {/* Personal Records */}
            <Text style={styles.sectionTitle}>{t('progress.personalRecords')}</Text>
            {prEntries.length > 0 ? (
              prEntries.map(([exerciseId, record]) => (
                <Card key={exerciseId} style={styles.prCard}>
                  <View style={styles.prIcon}>
                    <Ionicons name="trophy" size={18} color={COLORS.warning} />
                  </View>
                  <View style={styles.prInfo}>
                    <Text style={styles.prExercise}>{exerciseId}</Text>
                    <Text style={styles.prValue}>{record.weight}kg x {record.reps}</Text>
                  </View>
                  <Text style={styles.prDate}>{record.date}</Text>
                </Card>
              ))
            ) : (
              <Card style={styles.emptyCard}>
                <Ionicons name="barbell-outline" size={32} color={COLORS.textTertiary} />
                <Text style={styles.emptyText}>{t('progress.noPRs')}</Text>
              </Card>
            )}
          </>
        )}

        {/* Body Tab */}
        {activeTab === 'body' && (
          <>
            <Card style={styles.chartCard}>
              <Text style={styles.chartTitle}>{t('progress.weightProgress')}</Text>
              <LineChart
                data={weightData}
                width={CHART_WIDTH}
                height={180}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                  propsForDots: {
                    r: '4',
                    strokeWidth: '2',
                    stroke: COLORS.info,
                  },
                }}
                bezier
                style={styles.chart}
                withInnerLines={false}
                withOuterLines={false}
              />
            </Card>

            {/* Body Measurements */}
            <Text style={styles.sectionTitle}>{t('progress.measurements')}</Text>
            <Card style={styles.measureCard}>
              {bodyMetrics.length > 0 ? (
                <>
                  <View style={styles.measureRow}>
                    <Text style={styles.measureLabel}>{t('progress.weight')}</Text>
                    <Text style={styles.measureValue}>{bodyMetrics[bodyMetrics.length - 1]?.weight || '--'} kg</Text>
                  </View>
                  <View style={styles.measureRow}>
                    <Text style={styles.measureLabel}>{t('progress.chest')}</Text>
                    <Text style={styles.measureValue}>{bodyMetrics[bodyMetrics.length - 1]?.chest || '--'} cm</Text>
                  </View>
                  <View style={styles.measureRow}>
                    <Text style={styles.measureLabel}>{t('progress.waist')}</Text>
                    <Text style={styles.measureValue}>{bodyMetrics[bodyMetrics.length - 1]?.waist || '--'} cm</Text>
                  </View>
                  <View style={styles.measureRow}>
                    <Text style={styles.measureLabel}>{t('progress.arms')}</Text>
                    <Text style={styles.measureValue}>{bodyMetrics[bodyMetrics.length - 1]?.leftArm || '--'} cm</Text>
                  </View>
                </>
              ) : (
                <View style={styles.emptyInline}>
                  <Ionicons name="body-outline" size={24} color={COLORS.textTertiary} />
                  <Text style={styles.emptyText}>{t('progress.noMeasurements')}</Text>
                </View>
              )}
            </Card>
          </>
        )}

        {/* Health Tab */}
        {activeTab === 'health' && (
          <>
            <Card style={styles.chartCard}>
              <Text style={styles.chartTitle}>{t('progress.moodTrend')}</Text>
              <LineChart
                data={moodData}
                width={CHART_WIDTH}
                height={180}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
                  propsForDots: {
                    r: '4',
                    strokeWidth: '2',
                    stroke: COLORS.success,
                  },
                }}
                bezier
                style={styles.chart}
                withInnerLines={false}
                withOuterLines={false}
              />
            </Card>

            {/* Health Summary */}
            <Text style={styles.sectionTitle}>{t('progress.healthSummary')}</Text>
            <View style={styles.healthGrid}>
              <Card style={styles.healthItem}>
                <Ionicons name="moon-outline" size={22} color={COLORS.info} />
                <Text style={styles.healthValue}>
                  {healthMetrics.length > 0 ? healthMetrics[healthMetrics.length - 1]?.sleepHours || '--' : '--'}h
                </Text>
                <Text style={styles.healthLabel}>{t('progress.sleep')}</Text>
              </Card>
              <Card style={styles.healthItem}>
                <Ionicons name="happy-outline" size={22} color={COLORS.success} />
                <Text style={styles.healthValue}>
                  {healthMetrics.length > 0 ? healthMetrics[healthMetrics.length - 1]?.mood || '--' : '--'}/10
                </Text>
                <Text style={styles.healthLabel}>{t('progress.mood')}</Text>
              </Card>
              <Card style={styles.healthItem}>
                <Ionicons name="flash-outline" size={22} color={COLORS.warning} />
                <Text style={styles.healthValue}>
                  {healthMetrics.length > 0 ? healthMetrics[healthMetrics.length - 1]?.energy || '--' : '--'}/10
                </Text>
                <Text style={styles.healthLabel}>{t('progress.energy')}</Text>
              </Card>
              <Card style={styles.healthItem}>
                <Ionicons name="pulse-outline" size={22} color={COLORS.error} />
                <Text style={styles.healthValue}>
                  {healthMetrics.length > 0 ? healthMetrics[healthMetrics.length - 1]?.restingHR || '--' : '--'}
                </Text>
                <Text style={styles.healthLabel}>{t('progress.restingHR')}</Text>
              </Card>
            </View>
          </>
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
  summaryRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
  },
  summaryValue: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '900',
    color: COLORS.text,
  },
  summaryLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  tabActive: {
    backgroundColor: COLORS.accent,
  },
  tabText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textTertiary,
  },
  tabTextActive: {
    color: COLORS.text,
  },
  chartCard: {
    marginBottom: SPACING.lg,
  },
  chartTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  chartSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textTertiary,
    marginBottom: SPACING.md,
  },
  chart: {
    borderRadius: BORDER_RADIUS.md,
    marginLeft: -SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  prCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  prIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.warning + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prInfo: {
    flex: 1,
  },
  prExercise: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
    textTransform: 'capitalize',
  },
  prValue: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.accent,
    fontWeight: '600',
  },
  prDate: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
  },
  emptyCard: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.xl,
  },
  emptyInline: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  measureCard: {
    marginBottom: SPACING.lg,
  },
  measureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  measureLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  measureValue: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  healthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  healthItem: {
    width: '48%',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
  },
  healthValue: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '900',
    color: COLORS.text,
  },
  healthLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
  },
});
