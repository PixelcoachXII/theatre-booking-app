// utils/auth.web.js (Used automatically on Web)
export const saveAuth = async (token, user) => {
  localStorage.setItem('jwt_token', token);
  localStorage.setItem('user_data', JSON.stringify(user));
};

export const getAuth = async () => {
  const token = localStorage.getItem('jwt_token');
  const userStr = localStorage.getItem('user_data');
  return { token, user: userStr ? JSON.parse(userStr) : null };
};

export const clearAuth = async () => {
  localStorage.removeItem('jwt_token');
  localStorage.removeItem('user_data');
};