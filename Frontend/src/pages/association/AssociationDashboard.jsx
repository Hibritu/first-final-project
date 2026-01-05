import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { User, Bell } from 'lucide-react'

const AssociationDashboard = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Association Dashboard</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link to="/association/profile" className="card hover:shadow-lg transition-shadow">
              <User className="w-12 h-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Association Profile</h3>
              <p className="text-gray-600">View your association details and assigned kebeles</p>
            </Link>
            <Link to="/association/send-notification" className="card hover:shadow-lg transition-shadow">
              <Bell className="w-12 h-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Send Notification</h3>
              <p className="text-gray-600">Send notifications to citizens in your assigned kebeles</p>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default AssociationDashboard

