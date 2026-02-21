import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  TextInput,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import SafeArea from '../../components/SafeArea';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { estimateCalories } from '../../api/blackbox';
import { useNutritionStore } from '../../store/useStore';
import { MealLog } from '../../types';

interface EstimatedMeal {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export default function MealCameraScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { addMeal } = useNutritionStore();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [estimated, setEstimated] = useState<EstimatedMeal | null>(null);
  const [mealName, setMealName] = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [manualProtein, setManualProtein] = useState('');
  const [manualCarbs, setManualCarbs] = useState('');
  const [manualFats, setManualFats] = useState('');

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('common.error'), t('nutrition.cameraPermission'));
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      analyzeImage(result.assets[0].base64 || '');
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      analyzeImage(result.assets[0].base64 || '');
    }
  };

  const analyzeImage = async (base64: string) => {
    setLoading(true);
    try {
      const description = `I took a photo of a meal. The image is a food photo. Please estimate the nutritional content.`;
      const response = await estimateCalories(description);

      // Parse AI response
      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const meal: EstimatedMeal = {
            name: parsed.name || parsed.meal || 'Meal',
            calories: parseInt(parsed.calories) || 0,
            protein: parseInt(parsed.protein) || 0,
            carbs: parseInt(parsed.carbs) || 0,
            fats: parseInt(parsed.fats) || parseInt(parsed.fat) || 0,
          };
          setEstimated(meal);
          setMealName(meal.name);
          setManualCalories(meal.calories.toString());
          setManualProtein(meal.protein.toString());
          setManualCarbs(meal.carbs.toString());
          setManualFats(meal.fats.toString());
        }
      } catch (parseErr) {
        console.error('Parse error:', parseErr);
      }
    } catch (err) {
      console.error('AI estimation error:', err);
      Alert.alert(t('common.error'), t('nutrition.estimationFailed'));
    } finally {
      setLoading(false);
    }
  };

  const saveMeal = () => {
    const now = new Date();
    const hour = now.getHours();
    let mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack' = 'snack';
    if (hour >= 5 && hour < 11) mealType = 'breakfast';
    else if (hour >= 11 && hour < 15) mealType = 'lunch';
    else if (hour >= 17 && hour < 22) mealType = 'dinner';

    const meal: MealLog = {
      id: `meal-${Date.now()}`,
      userId: '',
      date: now.toISOString().split('T')[0],
      mealType,
      name: mealName || 'Meal',
      calories: parseInt(manualCalories) || 0,
      protein: parseInt(manualProtein) || 0,
      carbs: parseInt(manualCarbs) || 0,
      fats: parseInt(manualFats) || 0,
      imageUrl: imageUri || undefined,
      items: [{
        name: mealName || 'Meal',
        calories: parseInt(manualCalories) || 0,
        portion: '1 serving',
      }],
      confidence: estimated ? 'medium' : 'low',
      createdAt: now.toISOString(),
    };

    addMeal(meal);
    navigation.goBack();
  };

  return (
    <SafeArea>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('nutrition.scanMeal')}</Text>
        </View>

        {/* Image Area */}
        {imageUri ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: imageUri }} style={styles.mealImage} resizeMode="cover" />
            {loading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={COLORS.accent} />
                <Text style={styles.loadingText}>{t('nutrition.analyzing')}</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.cameraPlaceholder}>
            <Ionicons name="camera-outline" size={48} color={COLORS.textTertiary} />
            <Text style={styles.placeholderText}>{t('nutrition.takePhotoDesc')}</Text>
            <View style={styles.cameraButtons}>
              <TouchableOpacity style={styles.cameraBtn} onPress={takePhoto}>
                <Ionicons name="camera" size={24} color={COLORS.text} />
                <Text style={styles.cameraBtnText}>{t('nutrition.camera')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
                <Ionicons name="images" size={24} color={COLORS.text} />
                <Text style={styles.cameraBtnText}>{t('nutrition.gallery')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Retake */}
        {imageUri && !loading && (
          <View style={styles.retakeRow}>
            <TouchableOpacity style={styles.retakeBtn} onPress={takePhoto}>
              <Ionicons name="camera-outline" size={18} color={COLORS.accent} />
              <Text style={styles.retakeText}>{t('nutrition.retake')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.retakeBtn} onPress={pickImage}>
              <Ionicons name="images-outline" size={18} color={COLORS.accent} />
              <Text style={styles.retakeText}>{t('nutrition.gallery')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Manual Entry / Edit */}
        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>{t('nutrition.mealDetails')}</Text>

          <Text style={styles.inputLabel}>{t('nutrition.mealName')}</Text>
          <TextInput
            style={styles.input}
            value={mealName}
            onChangeText={setMealName}
            placeholder={t('nutrition.mealNamePlaceholder')}
            placeholderTextColor={COLORS.textTertiary}
          />

          <View style={styles.macroInputs}>
            <View style={styles.macroInputItem}>
              <Text style={styles.inputLabel}>{t('nutrition.calories')}</Text>
              <TextInput
                style={styles.macroInput}
                value={manualCalories}
                onChangeText={setManualCalories}
                placeholder="0"
                placeholderTextColor={COLORS.textTertiary}
                keyboardType="numeric"
              />
              <Text style={styles.inputUnit}>kcal</Text>
            </View>
            <View style={styles.macroInputItem}>
              <Text style={styles.inputLabel}>{t('nutrition.protein')}</Text>
              <TextInput
                style={[styles.macroInput, { borderColor: COLORS.protein + '40' }]}
                value={manualProtein}
                onChangeText={setManualProtein}
                placeholder="0"
                placeholderTextColor={COLORS.textTertiary}
                keyboardType="numeric"
              />
              <Text style={styles.inputUnit}>g</Text>
            </View>
            <View style={styles.macroInputItem}>
              <Text style={styles.inputLabel}>{t('nutrition.carbs')}</Text>
              <TextInput
                style={[styles.macroInput, { borderColor: COLORS.carbs + '40' }]}
                value={manualCarbs}
                onChangeText={setManualCarbs}
                placeholder="0"
                placeholderTextColor={COLORS.textTertiary}
                keyboardType="numeric"
              />
              <Text style={styles.inputUnit}>g</Text>
            </View>
            <View style={styles.macroInputItem}>
              <Text style={styles.inputLabel}>{t('nutrition.fats')}</Text>
              <TextInput
                style={[styles.macroInput, { borderColor: COLORS.fats + '40' }]}
                value={manualFats}
                onChangeText={setManualFats}
                placeholder="0"
                placeholderTextColor={COLORS.textTertiary}
                keyboardType="numeric"
              />
              <Text style={styles.inputUnit}>g</Text>
            </View>
          </View>
        </Card>

        {/* Save */}
        <Button
          title={t('nutrition.saveMeal')}
          onPress={saveMeal}
          style={styles.saveBtn}
        />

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
  imageContainer: {
    width: '100%',
    height: 250,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  mealImage: {
    width: '100%',
    height: '100%',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  loadingText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    fontWeight: '600',
  },
  cameraPlaceholder: {
    width: '100%',
    height: 250,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.backgroundCard,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  placeholderText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
  cameraButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  cameraBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.accent,
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  cameraBtnText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  retakeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  retakeText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.accent,
    fontWeight: '600',
  },
  formCard: {
    marginBottom: SPACING.lg,
  },
  formTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    marginBottom: SPACING.xs,
  },
  input: {
    height: 44,
    backgroundColor: COLORS.backgroundElevated,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  macroInputs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  macroInputItem: {
    width: '47%',
  },
  macroInput: {
    height: 44,
    backgroundColor: COLORS.backgroundElevated,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    textAlign: 'center',
  },
  inputUnit: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: 2,
  },
  saveBtn: {
    marginBottom: SPACING.lg,
  },
});
