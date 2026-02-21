import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useAuthStore } from '../../store/useStore';

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { user, profile, setUser, setProfile } = useAuthStore();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [age, setAge] = useState(profile?.age?.toString() || '');
  const [weight, setWeight] = useState(profile?.weight?.toString() || '');
  const [height, setHeight] = useState(profile?.height?.toString() || '');

  const handleSave = () => {
    if (user) {
      setUser({ ...user, fullName });
    }
    if (profile) {
      setProfile({
        ...profile,
        age: parseInt(age) || profile.age,
        weight: parseFloat(weight) || profile.weight,
        height: parseFloat(height) || profile.height,
      });
    }
    navigation.goBack();
  };

  const fields = [
    { label: t('profile.fullName'), value: fullName, onChange: setFullName, icon: 'person-outline', keyboardType: 'default' as const },
    { label: t('profile.age'), value: age, onChange: setAge, icon: 'calendar-outline', keyboardType: 'numeric' as const },
    { label: t('profile.weight'), value: weight, onChange: setWeight, icon: 'scale-outline', keyboardType: 'numeric' as const, suffix: 'kg' },
    { label: t('profile.height'), value: height, onChange: setHeight, icon: 'resize-outline', keyboardType: 'numeric' as const, suffix: 'cm' },
  ];

  return (
    <SafeArea>
      <ScrollView style={s.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={s.title}>{t('profile.title')}</Text>
        </View>

        {/* Avatar */}
        <View style={s.avatarContainer}>
          <View style={s.avatar}>
            <Ionicons name="person" size={40} color={COLORS.accent} />
          </View>
          <TouchableOpacity style={s.changePhotoBtn}>
            <Ionicons name="camera-outline" size={16} color={COLORS.accent} />
            <Text style={s.changePhotoText}>{t('profile.changePhoto')}</Text>
          </TouchableOpacity>
        </View>

        {/* Fields */}
        {fields.map((field, idx) => (
          <Card key={idx} style={s.fieldCard}>
            <View style={s.fieldHeader}>
              <Ionicons name={field.icon as any} size={18} color={COLORS.accent} />
              <Text style={s.fieldLabel}>{field.label}</Text>
            </View>
            <View style={s.inputRow}>
              <TextInput
                style={s.input}
                value={field.value}
                onChangeText={field.onChange}
                keyboardType={field.keyboardType}
                placeholderTextColor={COLORS.textTertiary}
                placeholder={field.label}
              />
              {field.suffix && <Text style={s.suffix}>{field.suffix}</Text>}
            </View>
          </Card>
        ))}

        {/* Info Cards */}
        {profile && (
          <>
            <Card style={s.infoCard}>
              <Text style={s.infoLabel}>{t('profile.fitnessLevel')}</Text>
              <Text style={s.infoValue}>{profile.fitnessLevel}</Text>
            </Card>
            <Card style={s.infoCard}>
              <Text style={s.infoLabel}>{t('profile.goals')}</Text>
              <Text style={s.infoValue}>{profile.goals?.join(', ') || '-'}</Text>
            </Card>
            <Card style={s.infoCard}>
              <Text style={s.infoLabel}>{t('profile.daysPerWeek')}</Text>
              <Text style={s.infoValue}>{profile.daysPerWeek} {t('profile.days')}</Text>
            </Card>
            <Card style={s.infoCard}>
              <Text style={s.infoLabel}>{t('profile.sessionDuration')}</Text>
              <Text style={s.infoValue}>{profile.sessionDuration} min</Text>
            </Card>
          </>
        )}

        {/* Save Button */}
        <Button
          title={t('profile.save')}
          onPress={handleSave}
          style={{ marginTop: SPACING.lg }}
        />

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
  avatarContainer: { alignItems: 'center', marginBottom: SPACING.xl },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.accent + '20', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm },
  changePhotoBtn: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  changePhotoText: { fontSize: FONTS.sizes.sm, color: COLORS.accent, fontWeight: '600' },
  fieldCard: { marginBottom: SPACING.sm },
  fieldHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.xs },
  fieldLabel: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textSecondary },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text, paddingVertical: SPACING.xs },
  suffix: { fontSize: FONTS.sizes.md, color: COLORS.textTertiary, fontWeight: '600' },
  infoCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  infoLabel: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
  infoValue: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text, textTransform: 'capitalize' },
});
