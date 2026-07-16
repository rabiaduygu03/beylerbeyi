import { fetchApi } from './api';

export const login = async (username, password) => {
  return await fetchApi('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
};

export const register = async (userData) => {
  return await fetchApi('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

export const getProfile = async () => {
  return await fetchApi('/auth/me', {
    method: 'GET',
  });
};
