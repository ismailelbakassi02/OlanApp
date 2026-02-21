// This file provides offline fallback data and helper utilities for exercises
// The primary source is the ExerciseDB API (https://exercisedb.dev)

import { ExerciseDbExercise } from '../api/exerciseDb';

// Body part categories for UI display
export const BODY_PARTS = [
  { id: 'chest', nameFr: 'Poitrine', nameAr: 'الصدر', icon: 'body-outline' },
  { id: 'back', nameFr: 'Dos', nameAr: 'الظهر', icon: 'arrow-back-circle-outline' },
  { id: 'shoulders', nameFr: 'Épaules', nameAr: 'الأكتاف', icon: 'barbell-outline' },
  { id: 'upper arms', nameFr: 'Bras (haut)', nameAr: 'الذراعين العلوية', icon: 'fitness-outline' },
  { id: 'lower arms', nameFr: 'Avant-bras', nameAr: 'الساعدين', icon: 'hand-left-outline' },
  { id: 'upper legs', nameFr: 'Cuisses', nameAr: 'الفخذين', icon: 'walk-outline' },
  { id: 'lower legs', nameFr: 'Mollets', nameAr: 'السمانة', icon: 'footsteps-outline' },
  { id: 'waist', nameFr: 'Abdominaux', nameAr: 'البطن', icon: 'ellipse-outline' },
  { id: 'cardio', nameFr: 'Cardio', nameAr: 'كارديو', icon: 'heart-outline' },
  { id: 'neck', nameFr: 'Cou', nameAr: 'الرقبة', icon: 'person-outline' },
];

// Equipment types for filtering
export const EQUIPMENT_TYPES = [
  { id: 'barbell', nameFr: 'Barre', nameAr: 'بار' },
  { id: 'dumbbell', nameFr: 'Haltères', nameAr: 'دمبلز' },
  { id: 'cable', nameFr: 'Poulie', nameAr: 'كابل' },
  { id: 'machine', nameFr: 'Machine', nameAr: 'آلة' },
  { id: 'body weight', nameFr: 'Poids du corps', nameAr: 'وزن الجسم' },
  { id: 'resistance band', nameFr: 'Bande élastique', nameAr: 'شريط مقاومة' },
  { id: 'kettlebell', nameFr: 'Kettlebell', nameAr: 'كيتلبل' },
  { id: 'smith machine', nameFr: 'Smith Machine', nameAr: 'سميث ماشين' },
  { id: 'ez barbell', nameFr: 'Barre EZ', nameAr: 'بار EZ' },
  { id: 'medicine ball', nameFr: 'Médecine ball', nameAr: 'كرة طبية' },
  { id: 'stability ball', nameFr: 'Swiss ball', nameAr: 'كرة التوازن' },
  { id: 'bosu ball', nameFr: 'Bosu ball', nameAr: 'كرة بوسو' },
  { id: 'roller', nameFr: 'Rouleau', nameAr: 'رولر' },
  { id: 'rope', nameFr: 'Corde', nameAr: 'حبل' },
  { id: 'band', nameFr: 'Bande', nameAr: 'شريط' },
  { id: 'assisted', nameFr: 'Assisté', nameAr: 'مساعد' },
  { id: 'leverage machine', nameFr: 'Machine à levier', nameAr: 'آلة رافعة' },
  { id: 'weighted', nameFr: 'Lesté', nameAr: 'بأوزان' },
  { id: 'olympic barbell', nameFr: 'Barre olympique', nameAr: 'بار أولمبي' },
  { id: 'trap bar', nameFr: 'Trap bar', nameAr: 'تراب بار' },
];

// Target muscles for filtering
export const TARGET_MUSCLES = [
  { id: 'abductors', nameFr: 'Abducteurs', nameAr: 'العضلات المبعدة' },
  { id: 'abs', nameFr: 'Abdominaux', nameAr: 'البطن' },
  { id: 'adductors', nameFr: 'Adducteurs', nameAr: 'العضلات المقربة' },
  { id: 'biceps', nameFr: 'Biceps', nameAr: 'البايسبس' },
  { id: 'calves', nameFr: 'Mollets', nameAr: 'السمانة' },
  { id: 'cardiovascular system', nameFr: 'Système cardiovasculaire', nameAr: 'الجهاز القلبي' },
  { id: 'delts', nameFr: 'Deltoïdes', nameAr: 'الدالية' },
  { id: 'forearms', nameFr: 'Avant-bras', nameAr: 'الساعدين' },
  { id: 'glutes', nameFr: 'Fessiers', nameAr: 'الأرداف' },
  { id: 'hamstrings', nameFr: 'Ischio-jambiers', nameAr: 'العضلة الخلفية' },
  { id: 'lats', nameFr: 'Dorsaux', nameAr: 'الظهرية العريضة' },
  { id: 'levator scapulae', nameFr: 'Élévateur de la scapula', nameAr: 'رافعة الكتف' },
  { id: 'pectorals', nameFr: 'Pectoraux', nameAr: 'الصدرية' },
  { id: 'quads', nameFr: 'Quadriceps', nameAr: 'العضلة الرباعية' },
  { id: 'serratus anterior', nameFr: 'Dentelé antérieur', nameAr: 'المسننة الأمامية' },
  { id: 'spine', nameFr: 'Colonne vertébrale', nameAr: 'العمود الفقري' },
  { id: 'traps', nameFr: 'Trapèzes', nameAr: 'الترابيز' },
  { id: 'triceps', nameFr: 'Triceps', nameAr: 'الترايسبس' },
  { id: 'upper back', nameFr: 'Haut du dos', nameAr: 'أعلى الظهر' },
];

// Helper function to get translated exercise name using AI
// (ExerciseDB only provides English names)
export function getExerciseDisplayName(
  exercise: ExerciseDbExercise,
  language: 'fr' | 'ar'
): string {
  // For now, return the English name - AI translation can be added later
  // The name from ExerciseDB is in English
  return exercise.name;
}

// Helper to get body part display info
export function getBodyPartInfo(bodyPartId: string, language: 'fr' | 'ar') {
  const part = BODY_PARTS.find(bp => bp.id === bodyPartId);
  if (!part) return { name: bodyPartId, icon: 'barbell-outline' };
  return {
    name: language === 'ar' ? part.nameAr : part.nameFr,
    icon: part.icon,
  };
}

// Helper to get equipment display name
export function getEquipmentName(equipmentId: string, language: 'fr' | 'ar') {
  const equip = EQUIPMENT_TYPES.find(e => e.id === equipmentId);
  if (!equip) return equipmentId;
  return language === 'ar' ? equip.nameAr : equip.nameFr;
}

// Helper to get muscle display name
export function getMuscleName(muscleId: string, language: 'fr' | 'ar') {
  const muscle = TARGET_MUSCLES.find(m => m.id === muscleId);
  if (!muscle) return muscleId;
  return language === 'ar' ? muscle.nameAr : muscle.nameFr;
}

// Map user equipment preferences to ExerciseDB equipment names
export function mapUserEquipmentToApi(userEquipment: string[]): string[] {
  const mapping: Record<string, string[]> = {
    fullGym: ['barbell', 'dumbbell', 'cable', 'machine', 'body weight', 'smith machine', 'ez barbell', 'leverage machine'],
    homeGym: ['dumbbell', 'barbell', 'body weight', 'resistance band', 'kettlebell'],
    dumbbellsOnly: ['dumbbell', 'body weight'],
    barbellOnly: ['barbell', 'body weight'],
    bodyweight: ['body weight'],
    resistanceBands: ['resistance band', 'body weight'],
    kettlebells: ['kettlebell', 'body weight'],
    machines: ['machine', 'cable', 'leverage machine', 'smith machine'],
  };

  const apiEquipment = new Set<string>();
  userEquipment.forEach(eq => {
    const mapped = mapping[eq];
    if (mapped) {
      mapped.forEach(m => apiEquipment.add(m));
    }
  });

  return Array.from(apiEquipment);
}

// Popular exercises for quick access (offline fallback)
export const POPULAR_EXERCISE_IDS = [
  'ztAa1RK', // Example IDs - these will be fetched from API
];

// Workout split templates
export const WORKOUT_SPLITS = {
  pushPullLegs: {
    nameFr: 'Push/Pull/Legs',
    nameAr: 'دفع/سحب/أرجل',
    days: [
      { name: 'Push', nameFr: 'Poussée', nameAr: 'دفع', bodyParts: ['chest', 'shoulders', 'upper arms'] },
      { name: 'Pull', nameFr: 'Tirage', nameAr: 'سحب', bodyParts: ['back', 'upper arms', 'lower arms'] },
      { name: 'Legs', nameFr: 'Jambes', nameAr: 'أرجل', bodyParts: ['upper legs', 'lower legs'] },
    ],
  },
  upperLower: {
    nameFr: 'Haut/Bas',
    nameAr: 'علوي/سفلي',
    days: [
      { name: 'Upper', nameFr: 'Haut du corps', nameAr: 'الجزء العلوي', bodyParts: ['chest', 'back', 'shoulders', 'upper arms'] },
      { name: 'Lower', nameFr: 'Bas du corps', nameAr: 'الجزء السفلي', bodyParts: ['upper legs', 'lower legs', 'waist'] },
    ],
  },
  fullBody: {
    nameFr: 'Corps entier',
    nameAr: 'الجسم كامل',
    days: [
      { name: 'Full Body', nameFr: 'Corps entier', nameAr: 'الجسم كامل', bodyParts: ['chest', 'back', 'shoulders', 'upper legs', 'waist'] },
    ],
  },
  broSplit: {
    nameFr: 'Split classique',
    nameAr: 'تقسيم كلاسيكي',
    days: [
      { name: 'Chest', nameFr: 'Poitrine', nameAr: 'الصدر', bodyParts: ['chest'] },
      { name: 'Back', nameFr: 'Dos', nameAr: 'الظهر', bodyParts: ['back'] },
      { name: 'Shoulders', nameFr: 'Épaules', nameAr: 'الأكتاف', bodyParts: ['shoulders'] },
      { name: 'Arms', nameFr: 'Bras', nameAr: 'الذراعين', bodyParts: ['upper arms', 'lower arms'] },
      { name: 'Legs', nameFr: 'Jambes', nameAr: 'الأرجل', bodyParts: ['upper legs', 'lower legs'] },
    ],
  },
};
