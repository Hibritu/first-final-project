import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const About = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-8">About</h1>
          <div className="space-y-6 text-gray-700 dark:text-slate-200">
            <p className="text-lg">
              Digital Waste Management System (DWMS) helps cities, associations, and citizens coordinate waste collection and improve service delivery.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Our Mission</h2>
            <p>
              Make waste collection smarter, faster, and more transparent through digital requests, tracking, and reporting.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Key Benefits</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Streamlined waste request submission and tracking</li>
              <li>Real-time visibility into service status</li>
              <li>Better insights for city planning and operations</li>
              <li>Improved coordination between stakeholders</li>
              <li>Support for cleaner and more sustainable cities</li>
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default About

