import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  register: (name, email, password, phone) =>
    api.post('/auth/register', { name, email, password, phone }),
}

export const paymentApi = {
  initiateStkPush: (data) =>
    api.post('/payments/stk', data),
}

export const transactionApi = {
  getTransactions: (params) =>
    api.get('/transactions', { params }),
  getTransaction: (txnId) =>
    api.get(`/transactions/${txnId}`),
}

export const savedNumberApi = {
  getAll: () =>
    api.get('/saved-numbers'),
  getVerified: () =>
    api.get('/saved-numbers/verified'),
  add: (data) =>
    api.post('/saved-numbers', data),
  verify: (id) =>
    api.put(`/saved-numbers/${id}/verify`),
  delete: (id) =>
    api.delete(`/saved-numbers/${id}`),
}

export default api
