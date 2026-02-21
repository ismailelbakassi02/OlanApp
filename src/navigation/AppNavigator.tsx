import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/useStore';
import { COLORS } from '../constants/theme';
import { isRTL } from '../i18n';

// Auth Screens
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Onboarding Screens
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';

// Main Tab Screens
import HomeScreen from '../screens/home/HomeScreen';
import WorkoutScreen from '../screens/workout/WorkoutScreen';
import NutritionScreen from '../screens/nutrition/NutritionScreen';
import ProgressScreen from '../screens/progress/ProgressScreen';
import CoachScreen from '../screens/coach/CoachScreen';

// Sub Screens
import ExerciseLibraryScreen from '../screens/workout/ExerciseLibraryScreen';
import ExerciseDetailScreen from '../screens/workout/ExerciseDetailScreen';
import ActiveWorkoutScreen from '../screens/workout/ActiveWorkoutScreen';
import WorkoutPlanScreen from '../screens/workout/WorkoutPlanScreen';
import GymScheduleScreen from '../screens/workout/GymScheduleScreen';
import MealCameraScreen from '../screens/nutrition/MealCameraScreen';
import WaterTrackerScreen from '../screens/nutrition/WaterTrackerScreen';
import GroceryListScreen from '../screens/nutrition/GroceryListScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import ProfileScreen from '../screens/settings/ProfileScreen';
import GamificationScreen from '../screens/gamification/GamificationScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const AuthStack = createStackNavigator();
const HomeStack = createStackNavigator();
const WorkoutStack = createStackNavigator();
const NutritionStack = createStackNavigator();
const ProgressStack = createStackNavigator();
const CoachStack = createStackNavigator();

// Auth Navigator
function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.background },
      }}
    >
      <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

// Home Stack
function HomeStackNavigator() {
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.background },
      }}
    >
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen name="Settings" component={SettingsScreen} />
      <HomeStack.Screen name="Profile" component={ProfileScreen} />
      <HomeStack.Screen name="Gamification" component={GamificationScreen} />
    </HomeStack.Navigator>
  );
}

// Workout Stack
function WorkoutStackNavigator() {
  return (
    <WorkoutStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.background },
      }}
    >
      <WorkoutStack.Screen name="WorkoutMain" component={WorkoutScreen} />
      <WorkoutStack.Screen name="ExerciseLibrary" component={ExerciseLibraryScreen} />
      <WorkoutStack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} />
      <WorkoutStack.Screen name="ActiveWorkout" component={ActiveWorkoutScreen} />
      <WorkoutStack.Screen name="WorkoutPlan" component={WorkoutPlanScreen} />
      <WorkoutStack.Screen name="GymSchedule" component={GymScheduleScreen} />
    </WorkoutStack.Navigator>
  );
}

// Nutrition Stack
function NutritionStackNavigator() {
  return (
    <NutritionStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.background },
      }}
    >
      <NutritionStack.Screen name="NutritionMain" component={NutritionScreen} />
      <NutritionStack.Screen name="MealCamera" component={MealCameraScreen} />
      <NutritionStack.Screen name="WaterTracker" component={WaterTrackerScreen} />
      <NutritionStack.Screen name="GroceryList" component={GroceryListScreen} />
    </NutritionStack.Navigator>
  );
}

// Progress Stack
function ProgressStackNavigator() {
  return (
    <ProgressStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.background },
      }}
    >
      <ProgressStack.Screen name="ProgressMain" component={ProgressScreen} />
    </ProgressStack.Navigator>
  );
}

// Coach Stack
function CoachStackNavigator() {
  return (
    <CoachStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.background },
      }}
    >
      <CoachStack.Screen name="CoachMain" component={CoachScreen} />
    </CoachStack.Navigator>
  );
}

// Main Tab Navigator
function MainTabNavigator() {
  const { t } = useTranslation();
  const rtl = isRTL();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.textTertiary,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Workout') {
            iconName = focused ? 'barbell' : 'barbell-outline';
          } else if (route.name === 'Nutrition') {
            iconName = focused ? 'nutrition' : 'nutrition-outline';
          } else if (route.name === 'Progress') {
            iconName = focused ? 'trending-up' : 'trending-up-outline';
          } else if (route.name === 'Coach') {
            iconName = focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline';
          }

          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{ tabBarLabel: t('tabs.home') }}
      />
      <Tab.Screen
        name="Workout"
        component={WorkoutStackNavigator}
        options={{ tabBarLabel: t('tabs.workout') }}
      />
      <Tab.Screen
        name="Nutrition"
        component={NutritionStackNavigator}
        options={{ tabBarLabel: t('tabs.nutrition') }}
      />
      <Tab.Screen
        name="Progress"
        component={ProgressStackNavigator}
        options={{ tabBarLabel: t('tabs.progress') }}
      />
      <Tab.Screen
        name="Coach"
        component={CoachStackNavigator}
        options={{ tabBarLabel: t('tabs.coach') }}
      />
    </Tab.Navigator>
  );
}

// Root Navigator
export default function AppNavigator() {
  const { isAuthenticated, isOnboarded } = useAuthStore();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : !isOnboarded ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <Stack.Screen name="Main" component={MainTabNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
