import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useAuthStore, useAppStore } from '../../store/useStore';
import i18n from '../../i18n';
import { User } from '../../types';

type SettingItem = {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
  isToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (val: boolean) => void;
  color?: string;
};

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { user, profile, logout } = useAuthStore();
  const { language, setLanguage, units, setUnits, notificationsEnabled, setNotificationsEnabled } = useAppStore();

  const toggleLanguage = () => {
    const newLang = language === 'fr' ? 'ar' : 'fr';
    setLanguage(newLang);
    i18n.changeLanguage(newLang);
  };

  const toggleUnits = () => {
    setUnits(units === 'metric' ? 'imperial' : 'metric');
  };

  const handleLogout = () => {
    Alert.alert(
      t('settings.logoutTitle'),
      t('settings.logoutMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.logout'),
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  const sections: { title: string; items: SettingItem[] }[] = [
    {
      title: t('settings.account'),
      items: [
        {
          icon: 'person-outline',
          label: t('settings.profile'),
          value: user?.fullName || user?.email || '',
          onPress: () => navigation.navigate('Profile'),
        },
        {
          icon: 'shield-outline',
          label: t('settings.privacy'),
          onPress: () => {},
        },
      ],
    },
    {
      title: t('settings.preferences'),
      items: [
        {
          icon: 'language-outline',
          label: t('settings.language'),
          value: language === 'fr' ? 'Francais' : 'العربية',
          onPress: toggleLanguage,
        },
        {
          icon: 'scale-outline',
          label: t('settings.units'),
          value: units === 'metric' ? 'kg / km' : 'lbs / miles',
          onPress: toggleUnits,
        },
        {
          icon: 'notifications-outline',
          label: t('settings.notifications'),
          isToggle: true,
          toggleValue: notificationsEnabled,
          onToggle: setNotificationsEnabled,
        },
      ],
    },
    {
      title: t('settings.workout'),
      items: [
        {
          icon: 'barbell-outline',
          label: t('settings.equipment'),
          onPress: () => {},
        },
        {
          icon: 'calendar-outline',
          label: t('settings.schedule'),
          onPress: () => navigation.navigate('GymSchedule'),
        },
        {
          icon: 'moon-outline',
          label: t('settings.ramadanMode'),
          isToggle: true,
          toggleValue: false,
          onToggle: () => {},
        },
      ],
    },
    {
      title: t('settings.data'),
      items: [
        {
          icon: 'cloud-upload-outline',
          label: t('settings.backup'),
          onPress: () => {},
        },
        {
          icon: 'download-outline',
          label: t('settings.exportData'),
          onPress: () => {},
        },
        {
          icon: 'sync-outline',
          label: t('settings.syncStatus'),
          value: t('settings.synced'),
        },
      ],
    },
    {
      title: t('settings.about'),
      items: [
        {
          icon: 'information-circle-outline',
          label: t('settings.version'),
          value: 'v1.0.0',
        },
        {
          icon: 'star-outline',
          label: t('settings.rateApp'),
          onPress: () => {},
        },
        {
          icon: 'chatbubble-outline',
          label: t('settings.feedback'),
          onPress: () => {},
        },
      ],
    },
  ];

  return (
    <SafeArea>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('settings.title')}</Text>

        {/* Profile Card */}
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Card style={styles.profileCard}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={28} color={COLORS.accent} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>
                {user?.fullName || t('settings.setUpProfile')}
              </Text>
              <Text style={styles.profileEmail}>{user?.email || ''}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textTertiary} />
          </Card>
        </TouchableOpacity>

        {/* Settings Sections */}
        {sections.map((section, sIdx) => (
          <View key={sIdx} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Card style={styles.sectionCard}>
              {section.items.map((item, iIdx) => (
                <TouchableOpacity
                  key={iIdx}
                  style={[
                    styles.settingRow,
                    iIdx < section.items.length - 1 && styles.settingRowBorder,
                  ]}
                  onPress={item.onPress}
                  disabled={item.isToggle}
                >
                  <View style={[styles.iconWrap, { backgroundColor: (item.color || COLORS.accent) + '15' }]}>
                    <Ionicons name={item.icon as any} size={18} color={item.color || COLORS.accent} />
                  </View>
                  <Text style={styles.settingLabel}>{item.label}</Text>
                  {item.isToggle ? (
                    <Switch
                      value={item.toggleValue}
                      onValueChange={item.onToggle}
                      trackColor={{ false: COLORS.border, true: COLORS.accent + '60' }}
                      thumbColor={item.toggleValue ? COLORS.accent : COLORS.textTertiary}
                    />
                  ) : (
                    <View style={styles.settingRight}>
                      {item.value ? (
                        <Text style={styles.settingValue}>{item.value}</Text>
                      ) : null}
                      {item.onPress && (
                        <Ionicons name="chevron-forward" size={16} color={COLORS.textTertiary} />
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
          <Text style={styles.logoutText}>{t('settings.logout')}</Text>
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
  title: {
    fontSize: FONTS.sizes.title,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
  },
  profileEmail: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
  },
  sectionCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  settingRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    fontWeight: '600',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  settingValue: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textTertiary,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.lg,
    marginTop: SPACING.md,
    backgroundColor: COLORS.error + '10',
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.error + '30',
  },
  logoutText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.error,
  },
});
