import { Stack } from 'expo-router';
import { Colors } from '../../src/theme/colors';

export default function SupplementsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
        animation: 'slide_from_right',
      }}
    />
  );
}
