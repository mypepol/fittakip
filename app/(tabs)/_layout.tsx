import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';

interface TabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
}

const CustomTabBar: React.FC<TabBarProps> = ({ state, descriptors, navigation }) => {
  const router = useRouter();

  return (
    <View style={styles.tabBarContainer}>
      <View style={styles.tabBar}>
        {/* Takvim */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => navigation.navigate('calendar')}
        >
          <View style={[
            styles.tabIconContainer,
            state.index === 1 && styles.tabIconActive
          ]}>
            <Text style={{ fontSize: 24 }}>📅</Text>
          </View>
          <Text style={[
            styles.labelText,
            state.index === 1 && styles.labelTextActive
          ]}>
            Takvim
          </Text>
        </TouchableOpacity>

        {/* Ortadaki + butonu */}
        <TouchableOpacity
          style={styles.addButtonContainer}
          onPress={() => router.push('/food/add')}
        >
          <View style={styles.addButton}>
            <Text style={{ fontSize: 28, color: Colors.white }}>+</Text>
          </View>
        </TouchableOpacity>

        {/* Mağaza */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => navigation.navigate('store')}
        >
          <View style={[
            styles.tabIconContainer,
            state.index === 2 && styles.tabIconActive
          ]}>
            <Text style={{ fontSize: 24 }}>🛒</Text>
          </View>
          <Text style={[
            styles.labelText,
            state.index === 2 && styles.labelTextActive
          ]}>
            Mağaza
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Ana Sayfa',
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Takvim',
        }}
      />
      <Tabs.Screen
        name="store"
        options={{
          title: 'Mağaza',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingTop: 10,
    paddingBottom: 30,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  tabIconContainer: {
    padding: 8,
    borderRadius: 12,
  },
  tabIconActive: {
    backgroundColor: Colors.surface,
  },
  labelText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  labelTextActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  addButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -30,
  },
  addButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
