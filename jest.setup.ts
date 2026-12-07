// Test environment: dummy Supabase settings (no network calls are made in these unit tests)
// and the official in-memory mock for AsyncStorage.
process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
process.env.EXPO_PUBLIC_SUPABASE_KEY = 'sb_publishable_test';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
