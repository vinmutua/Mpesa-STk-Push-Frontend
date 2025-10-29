import { useQuery } from '@tanstack/react-query'
import { transactionApi } from '../services/api'
import { BarChart3, DollarSign, CheckCircle, XCircle } from 'lucide-react'

export default function AdminDashboard() {
  const { data } = useQuery({
    queryKey: ['adminTransactions'],
    queryFn: async () => {
      const res = await transactionApi.getTransactions({ page: 0, size: 100 })
      return res.data
    },
    refetchInterval: 10000,
  })

  const stats = {
    total: data?.content?.length || 0,
    success: data?.content?.filter((t) => t.status === 'SUCCESS').length || 0,
    failed: data?.content?.filter((t) => t.status === 'FAILED').length || 0,
    pending: data?.content?.filter((t) => t.status === 'PENDING').length || 0,
    totalAmount: data?.content
      ?.filter((t) => t.status === 'SUCCESS')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0,
  }

  return (
    <div className="px-4">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Transactions</p>
              <p className="text-3xl font-bold mt-2">{stats.total}</p>
            </div>
            <BarChart3 className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Successful</p>
              <p className="text-3xl font-bold mt-2">{stats.success}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm">Failed</p>
              <p className="text-3xl font-bold mt-2">{stats.failed}</p>
            </div>
            <XCircle className="w-12 h-12 text-red-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Total Revenue</p>
              <p className="text-3xl font-bold mt-2">KES {stats.totalAmount.toFixed(2)}</p>
            </div>
            <DollarSign className="w-12 h-12 text-purple-200" />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {data?.content?.slice(0, 10).map((txn) => (
            <div key={txn.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div>
                <p className="font-medium">{txn.phone}</p>
                <p className="text-sm text-gray-600">KES {txn.amount}</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm ${
                  txn.status === 'SUCCESS'
                    ? 'bg-green-100 text-green-800'
                    : txn.status === 'FAILED'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {txn.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
