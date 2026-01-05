import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { RefreshCw, Mail } from 'lucide-react'

const VerifyOTP = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const email = location.state?.email || ''
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const { verifyOTP, resendOTP } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) {
      toast.error('Email not found. Please register again.')
      navigate('/register')
      return
    }
    
    setLoading(true)
    const result = await verifyOTP(email, otp)
    
    if (result.success) {
      toast.success('Email verified successfully! Please login.')
      navigate('/login')
    } else {
      toast.error(result.error)
    }
    setLoading(false)
  }

  const handleResendOTP = async () => {
    if (!email) {
      toast.error('Email not found. Please register again.')
      navigate('/register')
      return
    }

    if (resendCooldown > 0) {
      toast.error(`Please wait ${resendCooldown} seconds before requesting a new OTP`)
      return
    }

    setResending(true)
    const result = await resendOTP(email)
    
    if (result.success) {
      toast.success('New OTP sent to your email!')
      // Set cooldown timer (60 seconds)
      setResendCooldown(60)
      const timer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      toast.error(result.error)
    }
    setResending(false)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow flex items-center justify-center py-12">
        <div className="max-w-md w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="card"
          >
            <div className="text-center mb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <Mail className="w-8 h-8 text-primary-600" />
              </motion.div>
              <h1 className="text-3xl font-bold mb-2">Verify Email</h1>
              <p className="text-gray-600">
                Enter the OTP sent to <span className="font-semibold text-gray-900">{email}</span>
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">OTP Code</label>
                <input
                  type="text"
                  className="input-field text-center text-2xl tracking-widest font-mono"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  required
                  placeholder="000000"
                />
              </div>
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full"
              >
                {loading ? 'Verifying...' : 'Verify'}
              </motion.button>
            </form>
            
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600 text-center mb-3">
                Didn't receive the code?
              </p>
              <motion.button
                type="button"
                onClick={handleResendOTP}
                disabled={resending || resendCooldown > 0}
                whileHover={{ scale: resendCooldown === 0 ? 1.02 : 1 }}
                whileTap={{ scale: resendCooldown === 0 ? 0.98 : 1 }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
                {resending 
                  ? 'Sending...' 
                  : resendCooldown > 0 
                    ? `Resend OTP (${resendCooldown}s)` 
                    : 'Resend OTP'
                }
              </motion.button>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default VerifyOTP

