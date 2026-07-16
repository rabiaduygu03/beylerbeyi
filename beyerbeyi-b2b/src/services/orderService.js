import { fetchApi } from './api';

export const getOrders = async () => {
  return await fetchApi('/orders', {
    method: 'GET',
  });
};

export const createOrder = async (orderData) => {
  return await fetchApi('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
};

export const updateOrder = async (id, orderData) => {
  return await fetchApi(`/orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(orderData),
  });
};

export const cancelOrder = async (id) => {
  return await fetchApi(`/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'İptal edildi' }),
  });
};
