import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Button from '../../components/Button';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { changeLanguage } from '../../i18n';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const navigation = useNavigation<any>();
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'fr' ? 'ar' : 'fr';
    changeLanguage(newLang);
  };

  return (
    <SafeArea>
      <View style={styles.container}>
        {/* Language Toggle */}
        <View style={styles.langToggle}>
          <Button
            title={i18n.language === 'fr' ? 'AR' : 'FR'}
            onPress={toggleLanguage}
            variant="ghost"
            size="small"
            fullWidth={false}
          />
        </View>

        {/* Logo & Branding */}
        <View style={styles.brandSection}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>O</Text>
          </View>
          <Text style={styles.appName}>OLan</Text>
          <Text style={styles.tagline}>{t('auth.welcomeTitle')}</Text>
          <Text style={styles.subtitle}>{t('auth.welcomeSubtitle')}</Text>
        </View>

        {/* Features Preview */}
        <View style={styles.features}>
          <FeatureItem icon="barbell-outline" text={t('auth.feature1')} />
          <FeatureItem icon="flash-outline" text={t('auth.feature2')} />
          <FeatureItem icon="analytics-outline" text={t('auth.feature3')} />
          <FeatureItem icon="flame-outline" text={t('auth.feature4')} />
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title={t('auth.getStarted')}
            onPress={() => navigation.navigate('Register')}
            variant="primary"
            size="large"
          />
          <Button
            title={t('auth.alreadyHaveAccount')}
            onPress={() => navigation.navigate('Login')}
            variant="ghost"
            size="medium"
          />
        </View>
      </View>
    </SafeArea>
  );
}

function FeatureItem({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.featureItem}>
      <View style={styles.featureIconContainer}>
        <Ionicons name={icon} size={22} color={COLORS.accent} />
      </View>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    justifyContent: 'space-between',
    paddingBottom: SPACING.xxl,
  },
  langToggle: {
    alignItems: 'flex-end',
    paddingTop: SPACING.sm,
  },
  brandSection: {
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  logoText: {
    fontSize: 40,
    fontWeight: '900',
    color: COLORS.text,
  },
  appName: {
    fontSize: FONTS.sizes.hero,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: FONTS.sizes.xl,
    color: COLORS.accent,
    fontWeight: '600',
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
    lineHeight: 20,
  },
  features: {
    gap: SPACING.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  actions: {
    gap: SPACING.sm,
  },
});
