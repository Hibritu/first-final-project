import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../services/api'
import toast from 'react-hot-toast'

const SendNotification = () => {
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    target_audience: 'ALL',
    kebele_id: ''
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await api.post('/association/send-notification', formData)
      toast.success('Notification sent successfully!')
      navigate('/association/dashboard')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to send notification')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Send Notification</h1>
          <div className="card">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Message</label>
                <textarea
                  className="input-field"
                  rows="5"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Target Audience</label>
                <select
                  className="input-field"
                  value={formData.target_audience}
                  onChange={(e) => setFormData({ ...formData, target_audience: e.target.value })}
                >
                  <option value="ALL">All Citizens</option>
                  <option value="SPECIFIC_KEBELE">Specific Kebele</option>
                </select>
              </div>
              {formData.target_audience === 'SPECIFIC_KEBELE' && (
                <div>
                  <label className="block text-sm font-medium mb-2">Kebele ID</label>
                  <input
                    type="number"
                    className="input-field"
                    value={formData.kebele_id}
                    onChange={(e) => setFormData({ ...formData, kebele_id: e.target.value })}
                    required
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? 'Sending...' : 'Send Notification'}
              </button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default SendNotification

