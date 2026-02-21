import React from 'react';
import { View, StyleSheet, StatusBar, Platform } from 'react-native';
import { COLORS } from '../constants/theme';

interface SafeAreaProps {
  children: React.ReactNode;
  style?: any;
}

export default function SafeArea({ children, style }: SafeAreaProps) {
  return (
    <View style={[styles.container, style]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 50,
  },
});
