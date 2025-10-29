import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { savedNumberApi, paymentApi } from '../services/api'
import { CreditCard } from 'lucide-react'

export default function Checkout() {
  const [formData, setFormData] = useState({
    orderId: 1,
    amount: 1000,
    phone: '',
    savedNumberId: null,
  })
  const [message, setMessage] = useState(null)

  const { data: savedNumbers } = useQuery({
    queryKey: ['savedNumbers'],
    queryFn: async () => {
      const res = await savedNumberApi.getVerified()
      return res.data
    },
  })

  const mutation = useMutation({
    mutationFn: (data) => paymentApi.initiateStkPush(data),
    onSuccess: (response) => {
      setMessage({
        type: 'success',
        text: `STK Push sent! Transaction ID: ${response.data.txnId}`,
      })
    },
    onError: (error) => {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Payment failed',
      })
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate(formData)
  }

  return (
    <div className="max-w-2xl mx-auto px-4">
      <div className="card">
        <div className="flex items-center mb-6">
          <CreditCard className="w-8 h-8 text-primary-600 mr-3" />
          <h1 className="text-2xl font-bold">Checkout</h1>
        </div>

        {message && (
          <div
            className={`mb-4 p-4 rounded ${
              message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount (KES)
            </label>
            <input
              type="number"
              className="input"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          {savedNumbers && savedNumbers.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Saved Number
              </label>
              <select
                className="input"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    savedNumberId: e.target.value || null,
                    phone: '',
                  })
                }
              >
                <option value="">-- Select or enter phone --</option>
                {savedNumbers.map((num) => (
                  <option key={num.id} value={num.id}>
                    {num.label} - {num.phone}
                  </option>
                ))}
              </select>
            </div>
          )}

          {!formData.savedNumberId && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                className="input"
                placeholder="+254712345678"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required={!formData.savedNumberId}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Processing...' : 'Send STK Push'}
          </button>
        </form>
      </div>
    </div>
  )
}
