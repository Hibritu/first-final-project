import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'

const SubCityAdminDashboard = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Sub-City Admin Dashboard</h1>
          <div className="card">
            <p className="text-gray-600">Sub-City Admin dashboard content coming soon...</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default SubCityAdminDashboard

