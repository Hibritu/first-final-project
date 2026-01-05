import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import AnimatedCard from '../../components/AnimatedCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Trash2, AlertTriangle, TrendingUp, MapPin } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const CityDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/city/dashboard')
      setDashboardData(response.data.data)
    } catch (error) {
      toast.error('Failed to load dashboard data')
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

  const chartData = [
    { name: 'Week 1', kg: dashboardData?.trend?.weekly_avg_kg || 0 },
    { name: 'Week 2', kg: dashboardData?.trend?.weekly_avg_kg || 0 },
    { name: 'Week 3', kg: dashboardData?.trend?.weekly_avg_kg || 0 },
    { name: 'Week 4', kg: dashboardData?.trend?.weekly_avg_kg || 0 },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">City Admin Dashboard</h1>
            <p className="text-gray-600 mt-2">Overview of waste management across the city</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              { 
                label: 'Total Waste Collected', 
                value: `${(dashboardData?.total_waste_collected_kg || 0).toLocaleString()} kg`,
                icon: Trash2,
                bgColor: 'bg-primary-100',
                iconColor: 'text-primary-600',
                delay: 0
              },
              { 
                label: 'Sub-cities with Delays', 
                value: dashboardData?.subcities_with_delays?.length || 0,
                icon: AlertTriangle,
                bgColor: 'bg-red-100',
                iconColor: 'text-red-600',
                delay: 0.1
              },
              { 
                label: 'Resource Alerts', 
                value: dashboardData?.resource_shortage_alerts || 0,
                icon: AlertTriangle,
                bgColor: 'bg-yellow-100',
                iconColor: 'text-yellow-600',
                delay: 0.2
              },
              { 
                label: 'Weekly Average', 
                value: `${(dashboardData?.trend?.weekly_avg_kg || 0).toLocaleString()} kg`,
                icon: TrendingUp,
                bgColor: 'bg-blue-100',
                iconColor: 'text-blue-600',
                delay: 0.3
              }
            ].map((stat, index) => (
              <AnimatedCard key={index} delay={stat.delay} className="stat-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: stat.delay + 0.2 }}
                      className="text-3xl font-bold text-gray-900"
                    >
                      {stat.value}
                    </motion.p>
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className={`${stat.bgColor} p-4 rounded-xl shadow-sm`}
                  >
                    <stat.icon className={`w-7 h-7 ${stat.iconColor}`} />
                  </motion.div>
                </div>
              </AnimatedCard>
            ))}
          </div>

          {/* Charts and Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Trends Chart */}
            <AnimatedCard delay={0.4}>
              <h2 className="text-xl font-semibold mb-6 text-gray-800">Collection Trends</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Bar 
                    dataKey="kg" 
                    fill="#22c55e" 
                    radius={[8, 8, 0, 0]}
                    animationDuration={1000}
                  />
                </BarChart>
              </ResponsiveContainer>
            </AnimatedCard>

            {/* Sub-cities with Delays */}
            <AnimatedCard delay={0.5}>
              <h2 className="text-xl font-semibold mb-6 text-gray-800">Sub-cities with Delays</h2>
              {dashboardData?.subcities_with_delays?.length > 0 ? (
                <div className="space-y-3">
                  {dashboardData.subcities_with_delays.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-red-100 rounded-xl border border-red-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center">
                        <MapPin className="w-5 h-5 text-red-600 mr-3" />
                        <span className="font-medium text-gray-800">Sub-city {item.subcity_id}</span>
                      </div>
                      <span className="text-red-600 font-bold text-lg">{item.delay_days} days</span>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-gray-500 text-center py-12"
                >
                  No delays reported
                </motion.p>
              )}
            </AnimatedCard>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { to: '/city/subcities', title: 'Sub-cities Overview', desc: 'View all sub-cities and their status', delay: 0.6 },
              { to: '/city/resource-requests', title: 'Resource Requests', desc: 'Manage resource requests from sub-cities', delay: 0.7 },
              { to: '/city/policies', title: 'Policies', desc: 'View and manage city policies', delay: 0.8 }
            ].map((action, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: action.delay }}
                whileHover={{ y: -4 }}
              >
                <Link to={action.to} className="card block">
                  <h3 className="text-lg font-semibold mb-2 text-gray-800">{action.title}</h3>
                  <p className="text-gray-600 text-sm">{action.desc}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default CityDashboard

