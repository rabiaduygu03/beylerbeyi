import { fetchApi } from './api';

export const getDamageReports = async () => {
  return await fetchApi('/damageReports', {
    method: 'GET',
  });
};

export const createDamageReport = async (formData) => {
  return await fetchApi('/damageReports', {
    method: 'POST',
    body: formData,
  });
};
