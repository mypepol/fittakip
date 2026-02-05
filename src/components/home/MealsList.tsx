import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../theme/colors';
import { Meal } from '../../types';

interface MealsListProps {
  meals: Meal[];
  onMealPress?: (meal: Meal) => void;
}

const getMealIcon = (type: string) => {
  switch (type) {
    case 'breakfast': return '☀️';
    case 'lunch': return '🌤️';
    case 'dinner': return '🌙';
    case 'snack': return '🍎';
    default: return '🍽️';
  }
};

const getMealLabel = (type: string) => {
  switch (type) {
    case 'breakfast': return 'Kahvaltı';
    case 'lunch': return 'Öğle';
    case 'dinner': return 'Akşam';
    case 'snack': return 'Atıştırmalık';
    default: return 'Öğün';
  }
};

const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
};

// Öğünleri tipe göre grupla
const groupMealsByType = (meals: Meal[]) => {
  const groups: { [key: string]: Meal[] } = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  };

  meals.forEach(meal => {
    if (groups[meal.meal_type]) {
      groups[meal.meal_type].push(meal);
    }
  });

  return groups;
};

export const MealsList: React.FC<MealsListProps> = ({ meals, onMealPress }) => {
  const groupedMeals = groupMealsByType(meals);
  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>🍽️ Öğünler</Text>

      {mealTypes.map(type => {
        const typeMeals = groupedMeals[type];
        const totalCalories = typeMeals.reduce((sum, m) => sum + m.calories, 0);

        return (
          <TouchableOpacity
            key={type}
            style={styles.mealRow}
            onPress={() => typeMeals.length > 0 && onMealPress && onMealPress(typeMeals[0])}
            disabled={typeMeals.length === 0}
          >
            <View style={styles.mealLeft}>
              <Text style={styles.mealIcon}>{getMealIcon(type)}</Text>
              <View>
                <Text style={styles.mealLabel}>{getMealLabel(type)}</Text>
                {typeMeals.length > 0 && (
                  <Text style={styles.mealDescription} numberOfLines={1}>
                    {typeMeals.map(m => m.description).join(', ')}
                  </Text>
                )}
              </View>
            </View>
            <Text style={[
              styles.mealCalories,
              typeMeals.length === 0 && styles.mealCaloriesEmpty
            ]}>
              {typeMeals.length > 0 ? totalCalories : '—'}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  mealRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  mealLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  mealIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  mealLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  mealDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    maxWidth: 200,
  },
  mealCalories: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  mealCaloriesEmpty: {
    color: Colors.textSecondary,
  },
});
