import { fetchApi, API_URL } from './api';

export const getProducts = async () => {
  return await fetchApi('/products', {
    method: 'GET',
  });
};

export const getProductImageUrl = (url) => {
  if (!url) return 'https://placehold.co/400x400?text=Gorsel+Yok';
  if (url.startsWith('http')) return url;
  return `${API_URL}${url}`;
};
