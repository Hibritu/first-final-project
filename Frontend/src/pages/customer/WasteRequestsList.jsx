import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '../../hooks/useTranslation'
import { useLocation } from 'react-router-dom'
import api from '../../services/api'

const WasteRequestsList = () => {
  const { t } = useTranslation()
  const location = useLocation()
  const isCityView = location.pathname.startsWith('/city/')
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      setLoading(true)
      const response = await api.get('/customer/requests')
      setRequests(response.data.data)
      setError(null)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch requests')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    const normalized = String(status || '').trim().toUpperCase()
    switch (status) {
      case 'PENDING':
      case 'Pending':
      case normalized === 'PENDING' && status:
        return 'bg-yellow-100 text-yellow-800'
      case 'ASSIGNED':
      case 'Assigned':
      case normalized === 'ASSIGNED' && status:
        return 'bg-blue-100 text-blue-800'
      case 'IN_PROGRESS':
      case 'In-Progress':
      case normalized === 'IN_PROGRESS' && status:
        return 'bg-purple-100 text-purple-800'
      case 'COMPLETED':
      case 'Completed':
      case normalized === 'COMPLETED' && status:
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  const getRequestMessage = (request) => {
    return request?.message || request?.description || ''
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchRequests}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            My Waste Requests
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Track the status of your waste collection requests
          </p>
        </div>

        {requests.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-gray-400 mb-4">
              <svg
                className="mx-auto h-12 w-12"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No requests yet
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              You haven't submitted any waste collection requests yet.
            </p>
            {!isCityView && (
              <a
                href="/customer/create-waste-request"
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Create First Request
              </a>
            )}
          </motion.div>
        ) : (
          <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {requests.map((request, index) => (
                <motion.li
                  key={request.request_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                          Request #{request.request_id}
                        </h3>
                        <span
                          className={`ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                            request.status
                          )}`}
                        >
                          {request.status}
                        </span>
                      </div>
                      {request.request_type && (
                        <p className="mt-2 text-sm text-gray-700 dark:text-gray-200">
                          Type: {request.request_type}
                        </p>
                      )}
                      <div className="mt-2 sm:flex sm:justify-between">
                        <div className="sm:flex">
                          <p className="flex items-center text-sm text-gray-500 dark:text-gray-300">
                            <svg
                              className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            {request.kebele_name || 'Kebele'}
                          </p>
                          <p className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-300 sm:mt-0 sm:ml-6">
                            <svg
                              className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                                clipRule="evenodd"
                              />
                            </svg>
                            {formatDate(request.created_at)}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-300 sm:mt-0">
                          {request.weight_kg && (
                            <p className="flex items-center">
                              <svg
                                className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                                <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
                              </svg>
                              {request.weight_kg} kg
                            </p>
                          )}
                        </div>
                      </div>
                      {getRequestMessage(request) && (
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                          {getRequestMessage(request)}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>
        )}

        {!isCityView && (
          <div className="mt-6 flex justify-center">
            <a
              href="/customer/create-waste-request"
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <svg
                className="mr-2 h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              New Request
            </a>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default WasteRequestsList
