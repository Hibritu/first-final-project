import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import AnimatedCard from '../../components/AnimatedCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import api from '../../services/api'
import toast from 'react-hot-toast'

const CustomerProfile = () => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await api.get('/customer/profile')
      setProfile(response.data.data)
    } catch (error) {
      toast.error('Failed to load profile')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size={48} />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>
          <AnimatedCard>
            <div className="space-y-8">
              {[
                { label: 'Full Name', value: profile?.full_name, type: 'text' },
                { label: 'Phone', value: profile?.phone || 'Not provided', type: 'text' },
                { label: 'Kebele', value: profile?.kebele_name || 'Not assigned', type: 'text' },
                { 
                  label: 'Last Collection Date', 
                  value: profile?.last_collection_date 
                    ? new Date(profile.last_collection_date).toLocaleDateString()
                    : 'No collection recorded',
                  type: 'text'
                }
              ].map((field, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <label className="text-sm font-medium text-gray-500 block mb-2">{field.label}</label>
                  <p className="text-lg font-semibold text-gray-900">{field.value}</p>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <label className="text-sm font-medium text-gray-500 block mb-3">Kebele Fill Level</label>
                <div className="relative">
                  <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden shadow-inner">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${profile?.kebele_fill_level_percent || 0}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      className={`h-full rounded-full ${
                        profile?.kebele_fill_level_percent > 80 ? 'bg-gradient-to-r from-red-500 to-red-600' :
                        profile?.kebele_fill_level_percent > 50 ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' :
                        'bg-gradient-to-r from-green-500 to-green-600'
                      }`}
                    />
                  </div>
                  <p className="text-sm font-semibold text-gray-700 mt-2">
                    {profile?.kebele_fill_level_percent || 0}%
                  </p>
                </div>
              </motion.div>
            </div>
          </AnimatedCard>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default CustomerProfile

