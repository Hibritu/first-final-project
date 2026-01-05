import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { CheckCircle, XCircle, User, Mail, Calendar, Building, AlertCircle } from 'lucide-react'

const AssociationLeadersManagement = () => {
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [showApproveModal, setShowApproveModal] = useState(false)
  const [selectedLeader, setSelectedLeader] = useState(null)
  const [approveForm, setApproveForm] = useState({
    association_name: '',
    sub_city: '',
    kebele_ids: []
  })

  useEffect(() => {
    fetchLeaders()
  }, [filter])

  const fetchLeaders = async () => {
    try {
      const endpoint = filter === 'pending' 
        ? '/admin/association-leaders/pending'
        : filter === 'approved'
        ? '/admin/association-leaders?status=approved'
        : '/admin/association-leaders'
      
      const response = await api.get(endpoint)
      setLeaders(response.data.data || [])
    } catch (error) {
      toast.error('Failed to load association leaders')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = (leader) => {
    setSelectedLeader(leader)
    setShowApproveModal(true)
  }

  const handleApproveSubmit = async () => {
    if (!approveForm.association_name) {
      toast.error('Association name is required')
      return
    }

    try {
      await api.post('/admin/association-leaders/approve', {
        leader_id: selectedLeader.id,
        ...approveForm
      })
      toast.success('Association leader approved successfully!')
      setShowApproveModal(false)
      setSelectedLeader(null)
      setApproveForm({ association_name: '', sub_city: '', kebele_ids: [] })
      fetchLeaders()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to approve leader')
    }
  }

  const handleReject = async (leaderId) => {
    if (!window.confirm('Are you sure you want to reject this Association leader?')) {
      return
    }

    try {
      await api.post('/admin/association-leaders/reject', { leader_id: leaderId })
      toast.success('Association leader rejected')
      fetchLeaders()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to reject leader')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const pendingLeaders = leaders.filter(l => !l.is_approved)
  const approvedLeaders = leaders.filter(l => l.is_approved)

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Association Leaders</h1>
                <p className="text-gray-600 mt-2">Manage and approve Association leaders</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'all'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  All ({leaders.length})
                </button>
                <button
                  onClick={() => setFilter('pending')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'pending'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Pending ({pendingLeaders.length})
                </button>
                <button
                  onClick={() => setFilter('approved')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'approved'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Approved ({approvedLeaders.length})
                </button>
              </div>
            </div>

            {leaders.length === 0 ? (
              <div className="card text-center py-12">
                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Leaders Found</h3>
                <p className="text-gray-600">No association leaders found for the selected filter.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {leaders.map((leader, index) => (
                  <motion.div
                    key={leader.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="card"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-3">
                          <User className="w-5 h-5 text-primary-600" />
                          <h3 className="text-lg font-semibold text-gray-900">{leader.name}</h3>
                          {leader.is_approved ? (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Approved
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              Pending Approval
                            </span>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
                          <div className="flex items-center space-x-1">
                            <Mail className="w-4 h-4" />
                            <span>{leader.email}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>
                              Registered: {new Date(leader.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          {leader.association_name && (
                            <div className="flex items-center space-x-1">
                              <Building className="w-4 h-4" />
                              <span>Association: {leader.association_name}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex space-x-2 mt-4 md:mt-0">
                        {!leader.is_approved ? (
                          <>
                            <button
                              onClick={() => handleApprove(leader)}
                              className="btn-primary flex items-center"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(leader.id)}
                              className="btn-secondary flex items-center"
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-sm text-gray-500">Already approved</span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Approve Modal */}
      {showApproveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg max-w-md w-full p-6"
          >
            <h2 className="text-2xl font-bold mb-4">Approve Association Leader</h2>
            <p className="text-gray-600 mb-4">
              Approve <strong>{selectedLeader?.name}</strong> and create an association.
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Association Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={approveForm.association_name}
                  onChange={(e) => setApproveForm({ ...approveForm, association_name: e.target.value })}
                  placeholder="e.g., Green Cleaners Association"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sub-City
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={approveForm.sub_city}
                  onChange={(e) => setApproveForm({ ...approveForm, sub_city: e.target.value })}
                  placeholder="e.g., Sub City A"
                />
              </div>
            </div>
            
            <div className="flex space-x-4 mt-6">
              <button
                onClick={handleApproveSubmit}
                className="btn-primary flex-1"
              >
                Approve & Create
              </button>
              <button
                onClick={() => {
                  setShowApproveModal(false)
                  setSelectedLeader(null)
                  setApproveForm({ association_name: '', sub_city: '', kebele_ids: [] })
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default AssociationLeadersManagement

