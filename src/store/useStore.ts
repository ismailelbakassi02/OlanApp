import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  User,
  UserProfile,
  WorkoutPlan,
  WorkoutSession,
  ExerciseLog,
  SetLog,
  MealLog,
  WaterIntake,
  BodyMetric,
  HealthMetric,
  Streak,
  Achievement,
  UserLevel,
  WeeklyChallenge,
  GymSchedule,
  ChatMessage,
  GroceryList,
  ProgressPhoto,
  AppNotification,
} from '../types';

// ==================== AUTH STORE ====================
interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isOnboarded: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setIsAuthenticated: (value: boolean) => void;
  setIsLoading: (value: boolean) => void;
  setIsOnboarded: (value: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  isAuthenticated: false,
  isLoading: true,
  isOnboarded: false,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setIsAuthenticated: (value) => set({ isAuthenticated: value }),
  setIsLoading: (value) => set({ isLoading: value }),
  setIsOnboarded: (value) => set({ isOnboarded: value }),
  logout: () => set({ user: null, profile: null, isAuthenticated: false, isOnboarded: false }),
}));

// ==================== WORKOUT STORE ====================
interface WorkoutState {
  currentPlan: WorkoutPlan | null;
  activeSession: WorkoutSession | null;
  exerciseLogs: ExerciseLog[];
  gymSchedule: GymSchedule[];
  isWorkoutActive: boolean;
  restTimerSeconds: number;
  isRestTimerRunning: boolean;
  setCurrentPlan: (plan: WorkoutPlan | null) => void;
  setActiveSession: (session: WorkoutSession | null) => void;
  addExerciseLog: (log: ExerciseLog) => void;
  updateExerciseLog: (id: string, log: Partial<ExerciseLog>) => void;
  addSetLog: (exerciseLogId: string, setLog: SetLog) => void;
  updateSetLog: (exerciseLogId: string, setId: string, data: Partial<SetLog>) => void;
  setGymSchedule: (schedule: GymSchedule[]) => void;
  setIsWorkoutActive: (value: boolean) => void;
  setRestTimerSeconds: (seconds: number) => void;
  setIsRestTimerRunning: (value: boolean) => void;
  clearActiveSession: () => void;
}

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  currentPlan: null,
  activeSession: null,
  exerciseLogs: [],
  gymSchedule: [],
  isWorkoutActive: false,
  restTimerSeconds: 0,
  isRestTimerRunning: false,
  setCurrentPlan: (plan) => set({ currentPlan: plan }),
  setActiveSession: (session) => set({ activeSession: session }),
  addExerciseLog: (log) => set((state) => ({ exerciseLogs: [...state.exerciseLogs, log] })),
  updateExerciseLog: (id, data) =>
    set((state) => ({
      exerciseLogs: state.exerciseLogs.map((log) =>
        log.id === id ? { ...log, ...data } : log
      ),
    })),
  addSetLog: (exerciseLogId, setLog) =>
    set((state) => ({
      exerciseLogs: state.exerciseLogs.map((log) =>
        log.id === exerciseLogId
          ? { ...log, sets: [...log.sets, setLog] }
          : log
      ),
    })),
  updateSetLog: (exerciseLogId, setId, data) =>
    set((state) => ({
      exerciseLogs: state.exerciseLogs.map((log) =>
        log.id === exerciseLogId
          ? {
              ...log,
              sets: log.sets.map((s) => (s.id === setId ? { ...s, ...data } : s)),
            }
          : log
      ),
    })),
  setGymSchedule: (schedule) => set({ gymSchedule: schedule }),
  setIsWorkoutActive: (value) => set({ isWorkoutActive: value }),
  setRestTimerSeconds: (seconds) => set({ restTimerSeconds: seconds }),
  setIsRestTimerRunning: (value) => set({ isRestTimerRunning: value }),
  clearActiveSession: () =>
    set({ activeSession: null, exerciseLogs: [], isWorkoutActive: false }),
}));

// ==================== NUTRITION STORE ====================
interface NutritionState {
  todayMeals: MealLog[];
  todayWater: number; // ml
  waterGoal: number; // ml
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatsGoal: number;
  groceryList: GroceryList | null;
  setTodayMeals: (meals: MealLog[]) => void;
  addMeal: (meal: MealLog) => void;
  setTodayWater: (amount: number) => void;
  addWater: (amount: number) => void;
  setGoals: (goals: { calories: number; protein: number; carbs: number; fats: number; water: number }) => void;
  setGroceryList: (list: GroceryList | null) => void;
}

export const useNutritionStore = create<NutritionState>((set, get) => ({
  todayMeals: [],
  todayWater: 0,
  waterGoal: 2500, // 2.5L default
  calorieGoal: 2200,
  proteinGoal: 150,
  carbsGoal: 250,
  fatsGoal: 70,
  groceryList: null,
  setTodayMeals: (meals) => set({ todayMeals: meals }),
  addMeal: (meal) => set((state) => ({ todayMeals: [...state.todayMeals, meal] })),
  setTodayWater: (amount) => set({ todayWater: amount }),
  addWater: (amount) => set((state) => ({ todayWater: state.todayWater + amount })),
  setGoals: (goals) =>
    set({
      calorieGoal: goals.calories,
      proteinGoal: goals.protein,
      carbsGoal: goals.carbs,
      fatsGoal: goals.fats,
      waterGoal: goals.water,
    }),
  setGroceryList: (list) => set({ groceryList: list }),
}));

// ==================== PROGRESS STORE ====================
interface ProgressState {
  bodyMetrics: BodyMetric[];
  healthMetrics: HealthMetric[];
  progressPhotos: ProgressPhoto[];
  personalRecords: Record<string, { weight: number; reps: number; date: string }>;
  setBodyMetrics: (metrics: BodyMetric[]) => void;
  addBodyMetric: (metric: BodyMetric) => void;
  setHealthMetrics: (metrics: HealthMetric[]) => void;
  addHealthMetric: (metric: HealthMetric) => void;
  setProgressPhotos: (photos: ProgressPhoto[]) => void;
  addProgressPhoto: (photo: ProgressPhoto) => void;
  setPersonalRecords: (records: Record<string, { weight: number; reps: number; date: string }>) => void;
  updatePersonalRecord: (exerciseId: string, record: { weight: number; reps: number; date: string }) => void;
}

export const useProgressStore = create<ProgressState>((set) => ({
  bodyMetrics: [],
  healthMetrics: [],
  progressPhotos: [],
  personalRecords: {},
  setBodyMetrics: (metrics) => set({ bodyMetrics: metrics }),
  addBodyMetric: (metric) => set((state) => ({ bodyMetrics: [...state.bodyMetrics, metric] })),
  setHealthMetrics: (metrics) => set({ healthMetrics: metrics }),
  addHealthMetric: (metric) => set((state) => ({ healthMetrics: [...state.healthMetrics, metric] })),
  setProgressPhotos: (photos) => set({ progressPhotos: photos }),
  addProgressPhoto: (photo) => set((state) => ({ progressPhotos: [...state.progressPhotos, photo] })),
  setPersonalRecords: (records) => set({ personalRecords: records }),
  updatePersonalRecord: (exerciseId, record) =>
    set((state) => ({
      personalRecords: { ...state.personalRecords, [exerciseId]: record },
    })),
}));

// ==================== GAMIFICATION STORE ====================
interface GamificationState {
  streak: Streak | null;
  achievements: Achievement[];
  level: UserLevel;
  weeklyChallenges: WeeklyChallenge[];
  totalPoints: number;
  setStreak: (streak: Streak | null) => void;
  setAchievements: (achievements: Achievement[]) => void;
  unlockAchievement: (id: string) => void;
  setLevel: (level: UserLevel) => void;
  addXP: (amount: number) => void;
  setWeeklyChallenges: (challenges: WeeklyChallenge[]) => void;
  updateChallengeProgress: (id: string, current: number) => void;
  setTotalPoints: (points: number) => void;
}

export const useGamificationStore = create<GamificationState>((set) => ({
  streak: null,
  achievements: [],
  level: { level: 1, title: 'Débutant', currentXP: 0, xpToNextLevel: 100, totalXP: 0 },
  weeklyChallenges: [],
  totalPoints: 0,
  setStreak: (streak) => set({ streak }),
  setAchievements: (achievements) => set({ achievements }),
  unlockAchievement: (id) =>
    set((state) => ({
      achievements: state.achievements.map((a) =>
        a.id === id ? { ...a, isUnlocked: true, unlockedAt: new Date().toISOString() } : a
      ),
    })),
  setLevel: (level) => set({ level }),
  addXP: (amount) =>
    set((state) => {
      const newXP = state.level.currentXP + amount;
      const newTotalXP = state.level.totalXP + amount;
      if (newXP >= state.level.xpToNextLevel) {
        return {
          level: {
            ...state.level,
            level: state.level.level + 1,
            currentXP: newXP - state.level.xpToNextLevel,
            xpToNextLevel: Math.floor(state.level.xpToNextLevel * 1.5),
            totalXP: newTotalXP,
          },
        };
      }
      return {
        level: { ...state.level, currentXP: newXP, totalXP: newTotalXP },
      };
    }),
  setWeeklyChallenges: (challenges) => set({ weeklyChallenges: challenges }),
  updateChallengeProgress: (id, current) =>
    set((state) => ({
      weeklyChallenges: state.weeklyChallenges.map((c) =>
        c.id === id ? { ...c, current, isCompleted: current >= c.target } : c
      ),
    })),
  setTotalPoints: (points) => set({ totalPoints: points }),
}));

// ==================== COACH STORE ====================
interface CoachState {
  messages: ChatMessage[];
  isTyping: boolean;
  addMessage: (message: ChatMessage) => void;
  setMessages: (messages: ChatMessage[]) => void;
  setIsTyping: (value: boolean) => void;
  clearMessages: () => void;
}

export const useCoachStore = create<CoachState>((set) => ({
  messages: [],
  isTyping: false,
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setMessages: (messages) => set({ messages }),
  setIsTyping: (value) => set({ isTyping: value }),
  clearMessages: () => set({ messages: [] }),
}));

// ==================== APP STORE ====================
interface AppState {
  isOffline: boolean;
  pendingSyncItems: number;
  language: 'fr' | 'ar';
  units: 'metric' | 'imperial';
  notificationsEnabled: boolean;
  notifications: AppNotification[];
  setIsOffline: (value: boolean) => void;
  setPendingSyncItems: (count: number) => void;
  setLanguage: (lang: 'fr' | 'ar') => void;
  setUnits: (units: 'metric' | 'imperial') => void;
  setNotificationsEnabled: (value: boolean) => void;
  setNotifications: (notifications: AppNotification[]) => void;
  addNotification: (notification: AppNotification) => void;
  markNotificationRead: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isOffline: false,
  pendingSyncItems: 0,
  language: 'fr',
  units: 'metric',
  notificationsEnabled: true,
  notifications: [],
  setIsOffline: (value) => set({ isOffline: value }),
  setPendingSyncItems: (count) => set({ pendingSyncItems: count }),
  setLanguage: (lang) => set({ language: lang }),
  setUnits: (units) => set({ units }),
  setNotificationsEnabled: (value) => set({ notificationsEnabled: value }),
  setNotifications: (notifications) => set({ notifications }),
  addNotification: (notification) =>
    set((state) => ({ notifications: [notification, ...state.notifications] })),
  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      ),
    })),
}));
