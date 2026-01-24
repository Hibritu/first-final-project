import { Link } from 'react-router-dom'
import { User, Send, FileText } from 'lucide-react'
import SidebarLayout from '../../components/SidebarLayout'
import CustomerSidebar from '../../components/CustomerSidebar'

const CustomerDashboard = () => {
  return (
    <SidebarLayout
      Sidebar={CustomerSidebar}
      title="Customer Dashboard"
      subtitle="Manage your profile and requests"
      userLabel="Customer"
      userEmail=""
      userInitials="CU"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link to="/customer/profile" className="card hover:shadow-lg transition-shadow block">
          <User className="w-10 h-10 text-primary-600 mb-4" />
          <h3 className="text-lg font-semibold mb-1 text-gray-900 dark:text-slate-50">My Profile</h3>
          <p className="text-sm text-gray-600 dark:text-slate-300">View your profile and kebele information.</p>
        </Link>
        
        <Link to="/customer/waste-requests" className="card hover:shadow-lg transition-shadow block">
          <FileText className="w-10 h-10 text-primary-600 mb-4" />
          <h3 className="text-lg font-semibold mb-1 text-gray-900 dark:text-slate-50">My Waste Requests</h3>
          <p className="text-sm text-gray-600 dark:text-slate-300">View all your submitted waste requests.</p>
        </Link>
        <Link to="/customer/send-request" className="card hover:shadow-lg transition-shadow block">
          <Send className="w-10 h-10 text-primary-600 mb-4" />
          <h3 className="text-lg font-semibold mb-1 text-gray-900 dark:text-slate-50">Send Request</h3>
          <p className="text-sm text-gray-600 dark:text-slate-300">Submit a customer service request.</p>
        </Link>
      </div>
    </SidebarLayout>
  )
}

export default CustomerDashboard

