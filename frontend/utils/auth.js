// utils/auth.js (Used on iOS & Android)
import * as SecureStore from 'expo-secure-store';

export const saveAuth = async (token, user) => {
  await Promise.all([
    SecureStore.setItemAsync('jwt_token', token),
    SecureStore.setItemAsync('user_data', JSON.stringify(user))
  ]);
};

export const getAuth = async () => {
  const [token, userStr] = await Promise.all([
    SecureStore.getItemAsync('jwt_token'),
    SecureStore.getItemAsync('user_data')
  ]);
  return { token, user: userStr ? JSON.parse(userStr) : null };
};

export const clearAuth = async () => {
  await Promise.all([
    SecureStore.deleteItemAsync('jwt_token'),
    SecureStore.deleteItemAsync('user_data')
  ]);
};