import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useGamificationStore } from '../../store/useStore';

export default function GamificationScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { streak, achievements, level, weeklyChallenges, totalPoints } = useGamificationStore();

  const unlockedCount = achievements.filter(a => a.isUnlocked).length;

  return (
    <SafeArea>
      <ScrollView style={s.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={s.title}>{t('gamification.title')}</Text>
        </View>

        {/* Level Card */}
        <Card style={s.levelCard}>
          <View style={s.levelBadge}>
            <Ionicons name="shield" size={32} color={COLORS.warning} />
            <Text style={s.levelNum}>{level.level}</Text>
          </View>
          <View style={s.levelInfo}>
            <Text style={s.levelTitle}>{level.title}</Text>
            <View style={s.xpBarBg}>
              <View style={[s.xpBarFill, { width: `${(level.currentXP / level.xpToNextLevel) * 100}%` }]} />
            </View>
            <Text style={s.xpText}>{level.currentXP} / {level.xpToNextLevel} XP</Text>
          </View>
        </Card>

        {/* Stats Row */}
        <View style={s.statsRow}>
          <Card style={s.statCard}>
            <Ionicons name="flame" size={24} color={COLORS.accent} />
            <Text style={s.statVal}>{streak?.currentStreak || 0}</Text>
            <Text style={s.statLbl}>{t('gamification.streak')}</Text>
          </Card>
          <Card style={s.statCard}>
            <Ionicons name="star" size={24} color={COLORS.warning} />
            <Text style={s.statVal}>{totalPoints}</Text>
            <Text style={s.statLbl}>{t('gamification.points')}</Text>
          </Card>
          <Card style={s.statCard}>
            <Ionicons name="ribbon" size={24} color={COLORS.info} />
            <Text style={s.statVal}>{unlockedCount}</Text>
            <Text style={s.statLbl}>{t('gamification.badges')}</Text>
          </Card>
        </View>

        {/* Streak Details */}
        {streak && (
          <Card style={s.streakCard}>
            <View style={s.streakHeader}>
              <Ionicons name="flame" size={20} color={COLORS.accent} />
              <Text style={s.sectionTitle}>{t('gamification.streakDetails')}</Text>
            </View>
            <View style={s.streakRow}>
              <Text style={s.streakLabel}>{t('gamification.current')}</Text>
              <Text style={s.streakValue}>{streak.currentStreak} {t('gamification.days')}</Text>
            </View>
            <View style={s.streakRow}>
              <Text style={s.streakLabel}>{t('gamification.longest')}</Text>
              <Text style={s.streakValue}>{streak.longestStreak} {t('gamification.days')}</Text>
            </View>
            <View style={s.streakRow}>
              <Text style={s.streakLabel}>{t('gamification.freezeDays')}</Text>
              <Text style={s.streakValue}>{streak.freezeDaysUsed}/{streak.freezeDaysTotal}</Text>
            </View>
          </Card>
        )}

        {/* Weekly Challenges */}
        <Text style={s.sectionHeader}>{t('gamification.weeklyChallenges')}</Text>
        {weeklyChallenges.length > 0 ? (
          weeklyChallenges.map((challenge) => (
            <Card key={challenge.id} style={s.challengeCard}>
              <View style={s.challengeHeader}>
                <View style={[s.diffBadge, {
                  backgroundColor: challenge.difficulty === 'easy' ? COLORS.success + '20' :
                    challenge.difficulty === 'medium' ? COLORS.warning + '20' : COLORS.error + '20'
                }]}>
                  <Text style={[s.diffText, {
                    color: challenge.difficulty === 'easy' ? COLORS.success :
                      challenge.difficulty === 'medium' ? COLORS.warning : COLORS.error
                  }]}>{challenge.difficulty.toUpperCase()}</Text>
                </View>
                <Text style={s.challengeXP}>+{challenge.xpReward} XP</Text>
              </View>
              <Text style={s.challengeName}>{challenge.nameFr}</Text>
              <Text style={s.challengeDesc}>{challenge.descriptionFr}</Text>
              <View style={s.progressBarBg}>
                <View style={[s.progressBarFill, {
                  width: `${Math.min((challenge.current / challenge.target) * 100, 100)}%`,
                  backgroundColor: challenge.isCompleted ? COLORS.success : COLORS.accent,
                }]} />
              </View>
              <Text style={s.progressText}>{challenge.current}/{challenge.target}</Text>
            </Card>
          ))
        ) : (
          <Card style={s.emptyCard}>
            <Ionicons name="trophy-outline" size={32} color={COLORS.textTertiary} />
            <Text style={s.emptyText}>{t('gamification.noChallenges')}</Text>
          </Card>
        )}

        {/* Achievements */}
        <Text style={s.sectionHeader}>{t('gamification.achievements')}</Text>
        <View style={s.badgeGrid}>
          {achievements.length > 0 ? (
            achievements.map((badge) => (
              <View key={badge.id} style={[s.badgeItem, !badge.isUnlocked && s.badgeLocked]}>
                <View style={[s.badgeIcon, { backgroundColor: badge.isUnlocked ? COLORS.warning + '20' : COLORS.border }]}>
                  <Ionicons
                    name={badge.isUnlocked ? (badge.icon as any) || 'trophy' : 'lock-closed'}
                    size={24}
                    color={badge.isUnlocked ? COLORS.warning : COLORS.textTertiary}
                  />
                </View>
                <Text style={[s.badgeName, !badge.isUnlocked && s.badgeNameLocked]} numberOfLines={2}>
                  {badge.nameFr}
                </Text>
              </View>
            ))
          ) : (
            <Card style={s.emptyCard}>
              <Ionicons name="ribbon-outline" size={32} color={COLORS.textTertiary} />
              <Text style={s.emptyText}>{t('gamification.noAchievements')}</Text>
            </Card>
          )}
        </View>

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
  levelCard: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg, marginBottom: SPACING.lg },
  levelBadge: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.warning + '15', alignItems: 'center', justifyContent: 'center' },
  levelNum: { position: 'absolute', fontSize: FONTS.sizes.sm, fontWeight: '900', color: COLORS.warning, bottom: 8 },
  levelInfo: { flex: 1 },
  levelTitle: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.xs },
  xpBarBg: { height: 8, backgroundColor: COLORS.border, borderRadius: 4 },
  xpBarFill: { height: '100%', backgroundColor: COLORS.warning, borderRadius: 4 },
  xpText: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  statCard: { flex: 1, alignItems: 'center', gap: SPACING.xs, paddingVertical: SPACING.md },
  statVal: { fontSize: FONTS.sizes.xl, fontWeight: '900', color: COLORS.text },
  statLbl: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary },
  streakCard: { marginBottom: SPACING.lg },
  streakHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONTS.sizes.md, fontWeight: '800', color: COLORS.text },
  streakRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  streakLabel: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
  streakValue: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text },
  sectionHeader: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.md },
  challengeCard: { marginBottom: SPACING.sm },
  challengeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs },
  diffBadge: { paddingHorizontal: SPACING.sm, paddingVertical: 2, borderRadius: BORDER_RADIUS.sm },
  diffText: { fontSize: FONTS.sizes.xs, fontWeight: '800' },
  challengeXP: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.accent },
  challengeName: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  challengeDesc: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginBottom: SPACING.sm },
  progressBarBg: { height: 6, backgroundColor: COLORS.border, borderRadius: 3 },
  progressBarFill: { height: '100%', borderRadius: 3 },
  progressText: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary, marginTop: 4, textAlign: 'right' },
  emptyCard: { alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING.xl },
  emptyText: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  badgeItem: { width: '22%', alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.md },
  badgeLocked: { opacity: 0.5 },
  badgeIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  badgeName: { fontSize: FONTS.sizes.xs, color: COLORS.text, textAlign: 'center', fontWeight: '600' },
  badgeNameLocked: { color: COLORS.textTertiary },
});
