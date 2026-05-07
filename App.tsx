import React from 'react';
import { View, Text } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  try {
    return <AppNavigator />;
  } catch (e) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: 'red' }}>{String(e)}</Text>
      </View>
    );
  }
}