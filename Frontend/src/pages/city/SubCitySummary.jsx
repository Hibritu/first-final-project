import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../services/api'
import toast from 'react-hot-toast'

const SubCitySummary = () => {
  const { id } = useParams()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSummary()
  }, [id])

  const fetchSummary = async () => {
    try {
      const response = await api.get(`/city/subcity/${id}/summary`)
      setSummary(response.data.data)
    } catch (error) {
      toast.error('Failed to load sub-city summary')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link to="/city/subcities" className="text-primary-600 hover:underline mb-2 inline-block">
              ← Back to Sub-Cities
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{summary?.sub_city} - Summary</h1>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="card">
              <p className="text-sm text-gray-600">Total Kebeles</p>
              <p className="text-2xl font-bold mt-1">{summary?.statistics?.total_kebeles || 0}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-600">Total Associations</p>
              <p className="text-2xl font-bold mt-1">{summary?.statistics?.total_associations || 0}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-600">Total Citizens</p>
              <p className="text-2xl font-bold mt-1">{summary?.statistics?.total_citizens || 0}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-600">Completed Requests</p>
              <p className="text-2xl font-bold mt-1">{summary?.statistics?.completed_requests || 0}</p>
            </div>
          </div>

          {/* Associations Performance */}
          <div className="card mb-8">
            <h2 className="text-xl font-semibold mb-4">Associations Performance</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Association</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned Kebeles</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Completed (Last Week)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {summary?.associations?.map((assoc, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap font-medium">{assoc.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{assoc.assigned_kebeles}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{assoc.completed_last_week}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          assoc.performance_status === 'Active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {assoc.performance_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Citizen Requests Aggregate */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Citizen Requests Summary</h2>
            <div className="space-y-4">
              {summary?.citizen_requests_aggregate?.map((req, index) => (
                <div key={index} className="border-l-4 border-primary-500 pl-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold">{req.request_type}</h3>
                      <p className="text-sm text-gray-600">Total: {req.count} | Pending: {req.pending_count} | Completed: {req.completed_count}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default SubCitySummary

