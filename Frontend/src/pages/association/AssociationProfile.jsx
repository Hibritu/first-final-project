import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../services/api'
import toast from 'react-hot-toast'

const AssociationProfile = () => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await api.get('/association/profile')
      if (response.data.success) {
        setProfile(response.data.data)
        // Show info message if no association found
        if (response.data.data.message) {
          toast.error(response.data.data.message, { duration: 5000 })
        }
      } else {
        toast.error(response.data.error || 'Failed to load profile')
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to load profile'
      const isPendingApproval = error.response?.data?.pending_approval === true
      
      if (isPendingApproval) {
        // Don't show error toast for pending approval, show info instead
        toast.error(errorMessage, { duration: 6000 })
      } else {
        toast.error(errorMessage)
      }
      
      console.error('Profile fetch error:', error)
      // Set empty profile to prevent crash
      setProfile({
        association_name: null,
        assigned_kebeles: [],
        tasks_today: 0,
        pending_approval: isPendingApproval
      })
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

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-grow py-8">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="card">
              <p className="text-gray-600">Loading profile...</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const hasAssociation = profile.association_name !== null

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Association Profile</h1>
          
          {profile.pending_approval ? (
            <div className="card mb-6">
              <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-blue-800">Pending Approval</h3>
                    <div className="mt-2 text-sm text-blue-700">
                      <p>Your account is pending admin approval.</p>
                      <p className="mt-2">Once approved by an administrator, you will be able to access your profile and send notifications.</p>
                      <p className="mt-2 font-semibold">Please wait for admin approval to continue.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : !hasAssociation ? (
            <div className="card mb-6">
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">No Association Found</h3>
                    <div className="mt-2 text-sm text-yellow-700">
                      <p>Your account is registered as an Association Leader, but no association has been created for you yet.</p>
                      <p className="mt-2">Please contact the system administrator to create an association and assign it to your account.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="card mb-6">
                <h2 className="text-xl font-semibold mb-4">{profile.association_name}</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Tasks Today</p>
                    <p className="text-2xl font-bold">{profile.tasks_today || 0}</p>
                  </div>
                </div>
              </div>
              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Assigned Kebeles</h3>
                {profile.assigned_kebeles && profile.assigned_kebeles.length > 0 ? (
                  <div className="space-y-3">
                    {profile.assigned_kebeles.map((kebele, index) => (
                      <div key={index} className="border-l-4 border-primary-500 pl-4 py-2">
                        <p className="font-medium">{kebele.kebele_name}</p>
                        <p className="text-sm text-gray-600">Status: {kebele.current_status}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">No kebeles assigned yet.</p>
                )}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default AssociationProfile

