import React, { FC } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { CalculatorScreen } from './src/screens/CalculatorScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { colors } from './src/theme/colors';

export type RootTabParamList = {
  Calculator: undefined;
  History: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const App: FC = () => {
  return (
    <>
      <NavigationContainer
        children={
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarActiveTintColor: colors.primary,
              tabBarInactiveTintColor: colors.textSecondary,
              tabBarStyle: {
                backgroundColor: colors.background,
                borderTopColor: colors.border,
              },
              tabBarIcon: ({ color, size }) => {
                const iconName =
                  route.name === 'Calculator'
                    ? 'calculator-outline'
                    : 'time-outline';

                return <Ionicons name={iconName} size={size} color={color} />;
              },
            })}
            children={
              <>
                <Tab.Screen
                  name="Calculator"
                  component={CalculatorScreen}
                  options={{ title: 'Калькулятор' }}
                />
                <Tab.Screen
                  name="History"
                  component={HistoryScreen}
                  options={{ title: 'История' }}
                />
              </>
            }
          />
        }
      />
      <StatusBar style="dark" />
    </>
  );
};

export default App;



