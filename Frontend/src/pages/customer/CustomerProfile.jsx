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
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({ name: '', phone: '' })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await api.get('/customer/profile')
      setProfile(response.data.data)
      setFormData({ name: response.data.data.full_name || '', phone: response.data.data.phone || '' })
    } catch (error) {
      toast.error('Failed to load profile')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    setEditing(true)
  }

  const handleCancel = () => {
    setEditing(false)
    setFormData({ name: profile?.full_name || '', phone: profile?.phone || '' })
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      await api.put('/customer/profile', { name: formData.name, phone: formData.phone })
      toast.success('Profile updated successfully')
      setEditing(false)
      fetchProfile()
    } catch (error) {
      toast.error('Failed to update profile')
      console.error(error)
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
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
            {!editing && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleEdit}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Edit Profile
              </motion.button>
            )}
          </div>
          <AnimatedCard>
            <div className="space-y-8">
              {editing ? (
                <form onSubmit={handleSave} className="space-y-6">
                  <div>
                    <label className="text-sm font-medium text-gray-500 block mb-2">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 block mb-2">Phone</label>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Enter your phone number"
                    />
                  </div>
                  <div className="flex gap-4">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      type="submit"
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      Save
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={handleCancel}
                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                    >
                      Cancel
                    </motion.button>
                  </div>
                </form>
              ) : (
                <>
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
                </>
              )}
            </div>
          </AnimatedCard>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default CustomerProfile

