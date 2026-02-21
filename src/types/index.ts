// ==================== USER ====================
export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  language: 'fr' | 'ar';
  units: 'metric' | 'imperial';
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  age: number;
  gender: 'male' | 'female';
  weight: number; // kg
  height: number; // cm
  fitnessLevel: 'beginner' | 'intermediate' | 'advanced';
  goals: FitnessGoal[];
  equipment: Equipment[];
  daysPerWeek: number;
  sessionDuration: number; // minutes
  preferredDays: DayOfWeek[];
  injuries: string;
  ramadanMode: boolean;
  prayerTimes: boolean;
  createdAt: string;
  updatedAt: string;
}

export type FitnessGoal = 
  | 'loseWeight'
  | 'gainMuscle'
  | 'getStronger'
  | 'improveEndurance'
  | 'stayHealthy'
  | 'bodyRecomposition';

export type Equipment = 
  | 'fullGym'
  | 'homeGym'
  | 'dumbbellsOnly'
  | 'barbellOnly'
  | 'bodyweight'
  | 'resistanceBands'
  | 'kettlebells'
  | 'machines';

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

// ==================== EXERCISE (ExerciseDB API) ====================
export interface Exercise {
  exerciseId: string;
  name: string;
  gifUrl: string;
  targetMuscles: string[];
  bodyParts: string[];
  equipments: string[];
}

export type MuscleGroup = 
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'quadriceps'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abs'
  | 'core'
  | 'forearms'
  | 'traps'
  | 'fullBody'
  | 'upperBody'
  | 'lowerBody'
  | 'cardio';

export type ExerciseCategory = 
  | 'strength'
  | 'hypertrophy'
  | 'endurance'
  | 'flexibility'
  | 'cardio'
  | 'warmup'
  | 'cooldown';

// ==================== WORKOUT ====================
export interface WorkoutPlan {
  id: string;
  userId: string;
  name: string;
  description: string;
  duration: string; // e.g., "4 weeks"
  daysPerWeek: number;
  workouts: PlannedWorkout[];
  createdAt: string;
  isActive: boolean;
  generatedByAI: boolean;
}

export interface PlannedWorkout {
  id: string;
  planId: string;
  dayOfWeek: DayOfWeek;
  name: string;
  exercises: PlannedExercise[];
  estimatedDuration: number; // minutes
  order: number;
}

export interface PlannedExercise {
  id: string;
  workoutId: string;
  exerciseId: string;
  exercise?: Exercise;
  sets: number;
  reps: string; // e.g., "8-12" or "10"
  weight?: number;
  restSeconds: number;
  notes: string;
  order: number;
  supersetWith?: string; // exerciseId
}

export interface WorkoutSession {
  id: string;
  userId: string;
  planId?: string;
  plannedWorkoutId?: string;
  name: string;
  startedAt: string;
  completedAt?: string;
  duration: number; // seconds
  exerciseLogs: ExerciseLog[];
  notes: string;
  mood: number; // 1-10
  energy: number; // 1-10
  totalVolume: number;
  totalSets: number;
  isCompleted: boolean;
}

export interface ExerciseLog {
  id: string;
  sessionId: string;
  exerciseId: string;
  exercise?: Exercise;
  sets: SetLog[];
  notes: string;
  order: number;
}

export interface SetLog {
  id: string;
  exerciseLogId: string;
  setNumber: number;
  reps: number;
  weight: number;
  rpe?: number; // 1-10
  rir?: number; // 0-5
  isCompleted: boolean;
  isWarmup: boolean;
  isPR: boolean;
}

// ==================== GYM SCHEDULE ====================
export interface GymSchedule {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  plannedWorkoutId?: string;
  status: 'scheduled' | 'completed' | 'skipped' | 'rescheduled';
  skipReason?: string;
  rescheduledTo?: string; // YYYY-MM-DD
  completedSessionId?: string;
}

// ==================== NUTRITION ====================
export interface MealLog {
  id: string;
  userId: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  imageUrl?: string;
  items: MealItem[];
  confidence: 'high' | 'medium' | 'low';
  createdAt: string;
}

export interface MealItem {
  name: string;
  calories: number;
  portion: string;
}

export interface WaterIntake {
  id: string;
  userId: string;
  date: string;
  amount: number; // ml
  createdAt: string;
}

export interface DailyNutrition {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
  waterMl: number;
  meals: MealLog[];
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatsGoal: number;
  waterGoal: number;
}

export interface GroceryList {
  id: string;
  userId: string;
  weekStartDate: string;
  categories: GroceryCategory[];
  estimatedBudget: string;
  createdAt: string;
}

export interface GroceryCategory {
  name: string;
  items: GroceryItem[];
}

export interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
  estimatedPrice: string;
  isChecked: boolean;
}

// ==================== BODY METRICS ====================
export interface BodyMetric {
  id: string;
  userId: string;
  date: string;
  weight?: number;
  bodyFat?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  leftArm?: number;
  rightArm?: number;
  leftThigh?: number;
  rightThigh?: number;
  createdAt: string;
}

export interface ProgressPhoto {
  id: string;
  userId: string;
  date: string;
  imageUrl: string;
  type: 'front' | 'side' | 'back';
  notes?: string;
  createdAt: string;
}

// ==================== HEALTH ====================
export interface HealthMetric {
  id: string;
  userId: string;
  date: string;
  sleepHours?: number;
  sleepQuality?: number; // 1-10
  mood?: number; // 1-10
  energy?: number; // 1-10
  stress?: number; // 1-10
  restingHR?: number;
  hrv?: number;
  steps?: number;
  soreness: SorenessMap;
  createdAt: string;
}

export interface SorenessMap {
  [muscleGroup: string]: number; // 0-10
}

// ==================== GAMIFICATION ====================
export interface Streak {
  id: string;
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastWorkoutDate: string;
  freezeDaysUsed: number;
  freezeDaysTotal: number; // 2 per month
  streakStartDate: string;
}

export interface Achievement {
  id: string;
  name: string;
  nameFr: string;
  nameAr: string;
  description: string;
  descriptionFr: string;
  descriptionAr: string;
  icon: string;
  category: 'performance' | 'consistency' | 'progress' | 'social' | 'special';
  requirement: string;
  xpReward: number;
  isUnlocked: boolean;
  unlockedAt?: string;
}

export interface UserLevel {
  level: number;
  title: string;
  currentXP: number;
  xpToNextLevel: number;
  totalXP: number;
}

export interface WeeklyChallenge {
  id: string;
  name: string;
  nameFr: string;
  nameAr: string;
  description: string;
  descriptionFr: string;
  descriptionAr: string;
  difficulty: 'easy' | 'medium' | 'hard';
  target: number;
  current: number;
  xpReward: number;
  startDate: string;
  endDate: string;
  isCompleted: boolean;
}

// ==================== SOCIAL ====================
export interface Friend {
  id: string;
  userId: string;
  friendId: string;
  friendName: string;
  friendAvatar?: string;
  status: 'pending' | 'accepted' | 'blocked';
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  userAvatar?: string;
  value: number;
  metric: string;
}

// ==================== COACH ====================
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// ==================== NOTIFICATIONS ====================
export interface AppNotification {
  id: string;
  userId: string;
  type: 'workout' | 'water' | 'streak' | 'achievement' | 'social' | 'recovery' | 'milestone';
  title: string;
  body: string;
  isRead: boolean;
  data?: any;
  createdAt: string;
}
