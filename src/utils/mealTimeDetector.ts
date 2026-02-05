import { MealType } from '../types';
import { MEAL_TIMES } from './constants';

export function detectMealType(): MealType {
  const hour = new Date().getHours();

  if (hour >= MEAL_TIMES.breakfast.start && hour < MEAL_TIMES.breakfast.end) {
    return 'breakfast';
  }
  if (hour >= MEAL_TIMES.lunch.start && hour < MEAL_TIMES.lunch.end) {
    return 'lunch';
  }
  if (hour >= MEAL_TIMES.dinner.start && hour < MEAL_TIMES.dinner.end) {
    return 'dinner';
  }
  return 'snack';
}
