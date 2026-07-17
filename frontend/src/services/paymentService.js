import api from './api';

export const createPaymentSession = (orderId, gateway = 'STRIPE') => {
  return api.post('/payment/create', null, { params: { orderId, gateway } });
};

export const verifyPayment = (paymentVerifyData) => {
  return api.post('/payment/verify', paymentVerifyData);
};

export const getPaymentDetailsByOrder = (orderId) => {
  return api.get(`/payment/order/${orderId}`);
};

export const refundPayment = (orderId) => {
  return api.post('/payment/refund', null, { params: { orderId } });
};
