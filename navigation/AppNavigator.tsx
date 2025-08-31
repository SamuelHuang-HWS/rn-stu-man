/*
 * @Author: Huang Wensong
 * @Date: 2025-08-30 15:00:47
 * @LastEditors: Huang Wensong
 * @LastEditTime: 2025-08-30 15:05:23
 * @FilePath: \rn-stu-app\navigation\AppNavigator.tsx
 * @Description:
 */
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { FontAwesome } from "@expo/vector-icons";
import StudentListScreen from "../screens/StudentListScreen";
import StatisticsScreen from "../screens/StatisticsScreen";
import StudentFormScreen from "../screens/StudentFormScreen";

const Tab = createBottomTabNavigator();
const StudentStack = createStackNavigator();

// 学生列表堆栈导航器
const StudentStackNavigator: React.FC = () => {
  return (
    <StudentStack.Navigator screenOptions={{ headerShown: false }}>
      <StudentStack.Screen
        name='StudentListScreen'
        component={StudentListScreen}
      />
      <StudentStack.Screen name='StudentForm' component={StudentFormScreen} />
    </StudentStack.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        initialRouteName='StudentList'
        screenOptions={{
          tabBarActiveTintColor: "#1890ff",
          tabBarInactiveTintColor: "#666",
          tabBarStyle: {
            backgroundColor: "#fff",
            borderTopWidth: 0,
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: -2,
            },
            shadowOpacity: 0.05,
            shadowRadius: 3,
            elevation: 5,
          },
        }}
      >
        {/* 学生列表标签页 - 包含堆栈导航 */}
        <Tab.Screen
          name='StudentList'
          component={StudentStackNavigator}
          options={{
            title: "学生列表",
            tabBarIcon: ({ color, size }) => (
              <FontAwesome name='users' size={size} color={color} />
            ),
          }}
        />

        {/* 统计信息标签页 */}
        <Tab.Screen
          name='Statistics'
          component={StatisticsScreen}
          options={{
            title: "统计信息",
            tabBarIcon: ({ color, size }) => (
              <FontAwesome name='bar-chart' size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
