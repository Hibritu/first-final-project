import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { User, Send, FileText } from 'lucide-react'

const CustomerDashboard = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Customer Dashboard</h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/customer/profile" className="card hover:shadow-lg transition-shadow">
              <User className="w-12 h-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">My Profile</h3>
              <p className="text-gray-600">View your profile and kebele information</p>
            </Link>
            <Link to="/customer/create-waste-request" className="card hover:shadow-lg transition-shadow">
              <Send className="w-12 h-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Create Waste Request</h3>
              <p className="text-gray-600">Submit a new waste collection request</p>
            </Link>
            <Link to="/customer/waste-requests" className="card hover:shadow-lg transition-shadow">
              <FileText className="w-12 h-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">My Waste Requests</h3>
              <p className="text-gray-600">View all your submitted waste requests</p>
            </Link>
            <Link to="/customer/send-request" className="card hover:shadow-lg transition-shadow">
              <Send className="w-12 h-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Send Request</h3>
              <p className="text-gray-600">Submit a customer service request</p>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default CustomerDashboard

