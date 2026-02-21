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
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useWorkoutStore } from '../../store/useStore';
import { GymSchedule } from '../../types';

const DAYS_OF_WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;

const DAY_LABELS: Record<string, { fr: string; ar: string }> = {
  monday: { fr: 'Lundi', ar: 'الاثنين' },
  tuesday: { fr: 'Mardi', ar: 'الثلاثاء' },
  wednesday: { fr: 'Mercredi', ar: 'الأربعاء' },
  thursday: { fr: 'Jeudi', ar: 'الخميس' },
  friday: { fr: 'Vendredi', ar: 'الجمعة' },
  saturday: { fr: 'Samedi', ar: 'السبت' },
  sunday: { fr: 'Dimanche', ar: 'الأحد' },
};

export default function GymScheduleScreen() {
  const navigation = useNavigation<any>();
  const { t, i18n } = useTranslation();
  const { gymSchedule, setGymSchedule } = useWorkoutStore();
  const lang = i18n.language as 'fr' | 'ar';

  const getToday = () => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date().getDay()];
  };

  const today = getToday();

  // Generate current week dates
  const getWeekDates = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));

    return DAYS_OF_WEEK.map((day, idx) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + idx);
      return {
        day,
        date: date.toISOString().split('T')[0],
        dayNum: date.getDate(),
      };
    });
  };

  const weekDates = getWeekDates();

  const getScheduleForDate = (date: string) => {
    return gymSchedule.find(s => s.date === date);
  };

  const toggleDay = (date: string, day: string) => {
    const existing = getScheduleForDate(date);
    if (existing) {
      setGymSchedule(gymSchedule.filter(s => s.date !== date));
    } else {
      const newSchedule: GymSchedule = {
        id: `sched-${Date.now()}`,
        userId: '',
        date,
        status: 'scheduled',
      };
      setGymSchedule([...gymSchedule, newSchedule]);
    }
  };

  const skipDay = (date: string) => {
    Alert.alert(
      t('schedule.skipTitle'),
      t('schedule.skipMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('schedule.skip'),
          onPress: () => {
            setGymSchedule(
              gymSchedule.map(s =>
                s.date === date ? { ...s, status: 'skipped' as const } : s
              )
            );
          },
        },
      ]
    );
  };

  const scheduledCount = gymSchedule.filter(s => s.status === 'scheduled' || s.status === 'completed').length;
  const completedCount = gymSchedule.filter(s => s.status === 'completed').length;
  const skippedCount = gymSchedule.filter(s => s.status === 'skipped').length;

  return (
    <SafeArea>
      <ScrollView style={s.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={s.title}>{t('schedule.title')}</Text>
        </View>

        {/* Stats */}
        <View style={s.statsRow}>
          <Card style={s.statCard}>
            <Ionicons name="calendar-outline" size={18} color={COLORS.accent} />
            <Text style={s.statVal}>{scheduledCount}</Text>
            <Text style={s.statLbl}>{t('schedule.scheduled')}</Text>
          </Card>
          <Card style={s.statCard}>
            <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.success} />
            <Text style={s.statVal}>{completedCount}</Text>
            <Text style={s.statLbl}>{t('schedule.completed')}</Text>
          </Card>
          <Card style={s.statCard}>
            <Ionicons name="close-circle-outline" size={18} color={COLORS.error} />
            <Text style={s.statVal}>{skippedCount}</Text>
            <Text style={s.statLbl}>{t('schedule.skipped')}</Text>
          </Card>
        </View>

        {/* Week View */}
        <Text style={s.sectionTitle}>{t('schedule.thisWeek')}</Text>
        <View style={s.weekGrid}>
          {weekDates.map(({ day, date, dayNum }) => {
            const schedule = getScheduleForDate(date);
            const isToday = day === today;
            const isScheduled = !!schedule;
            const status = schedule?.status || 'none';

            return (
              <TouchableOpacity
                key={day}
                style={[
                  s.dayCard,
                  isToday && s.dayCardToday,
                  status === 'completed' && s.dayCardCompleted,
                  status === 'skipped' && s.dayCardSkipped,
                ]}
                onPress={() => toggleDay(date, day)}
                onLongPress={() => isScheduled ? skipDay(date) : undefined}
              >
                <Text style={[s.dayLabel, isToday && s.dayLabelToday]}>
                  {DAY_LABELS[day][lang].substring(0, 3)}
                </Text>
                <Text style={[s.dayNum, isToday && s.dayNumToday]}>{dayNum}</Text>
                {status === 'scheduled' && (
                  <Ionicons name="barbell" size={14} color={COLORS.accent} />
                )}
                {status === 'completed' && (
                  <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
                )}
                {status === 'skipped' && (
                  <Ionicons name="close-circle" size={14} color={COLORS.error} />
                )}
                {status === 'none' && (
                  <Ionicons name="add-circle-outline" size={14} color={COLORS.textTertiary} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Instructions */}
        <Card style={s.infoCard}>
          <Ionicons name="information-circle-outline" size={20} color={COLORS.info} />
          <View style={s.infoContent}>
            <Text style={s.infoTitle}>{t('schedule.howToUse')}</Text>
            <Text style={s.infoText}>{t('schedule.tapToSchedule')}</Text>
            <Text style={s.infoText}>{t('schedule.longPressToSkip')}</Text>
            <Text style={s.infoText}>{t('schedule.skippedDaysReschedule')}</Text>
          </View>
        </Card>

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
  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  statCard: { flex: 1, alignItems: 'center', gap: SPACING.xs, paddingVertical: SPACING.md },
  statVal: { fontSize: FONTS.sizes.lg, fontWeight: '900', color: COLORS.text },
  statLbl: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.md },
  weekGrid: { flexDirection: 'row', gap: SPACING.xs, marginBottom: SPACING.lg },
  dayCard: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayCardToday: { borderColor: COLORS.accent, borderWidth: 2 },
  dayCardCompleted: { backgroundColor: COLORS.success + '10', borderColor: COLORS.success },
  dayCardSkipped: { backgroundColor: COLORS.error + '10', borderColor: COLORS.error + '40' },
  dayLabel: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.textTertiary, textTransform: 'uppercase' },
  dayLabelToday: { color: COLORS.accent },
  dayNum: { fontSize: FONTS.sizes.lg, fontWeight: '900', color: COLORS.text },
  dayNumToday: { color: COLORS.accent },
  infoCard: { flexDirection: 'row', gap: SPACING.md, alignItems: 'flex-start' },
  infoContent: { flex: 1 },
  infoTitle: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.xs },
  infoText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginBottom: 4 },
});
