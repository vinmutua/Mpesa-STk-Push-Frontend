import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { savedNumberApi } from '../services/api'
import { Phone, Plus, Trash2 } from 'lucide-react'

export default function SavedNumbers() {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ label: '', phone: '', type: 'PRIMARY' })
  const queryClient = useQueryClient()

  const { data: savedNumbers, isLoading } = useQuery({
    queryKey: ['savedNumbers'],
    queryFn: async () => {
      const res = await savedNumberApi.getAll()
      return res.data
    },
  })

  const addMutation = useMutation({
    mutationFn: (data) => savedNumberApi.add(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['savedNumbers'])
      setShowForm(false)
      setFormData({ label: '', phone: '', type: 'PRIMARY' })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => savedNumberApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['savedNumbers'])
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    addMutation.mutate(formData)
  }

  if (isLoading) return <div>Loading...</div>

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Phone className="w-8 h-8 text-primary-600 mr-3" />
            <h1 className="text-2xl font-bold">Saved Phone Numbers</h1>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Number
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
            <input
              type="text"
              placeholder="Label (e.g., Primary, Work)"
              className="input"
              value={formData.label}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              required
            />
            <input
              type="tel"
              placeholder="+254712345678"
              className="input"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
            <button type="submit" className="btn btn-primary" disabled={addMutation.isPending}>
              {addMutation.isPending ? 'Adding...' : 'Add Number'}
            </button>
          </form>
        )}

        <div className="space-y-4">
          {savedNumbers && savedNumbers.length > 0 ? (
            savedNumbers.map((num) => (
              <div key={num.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold">{num.label}</p>
                  <p className="text-gray-600">{num.phone}</p>
                  <div className="flex gap-2 mt-1">
                    {num.isVerified && (
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">
                        Verified
                      </span>
                    )}
                    {num.isDefault && (
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                        Default
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => deleteMutation.mutate(num.id)}
                  className="btn btn-danger"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-8">No saved numbers yet</p>
          )}
        </div>
      </div>
    </div>
  )
}
