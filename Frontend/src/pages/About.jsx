import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const About = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-8">About Us</h1>
          <div className="space-y-6 text-gray-700">
            <p className="text-lg">
              The Digital Waste Management System (DWMS) is a comprehensive platform designed to
              revolutionize waste collection and management in modern cities. Our mission is to create
              a cleaner, more sustainable environment through technology-driven solutions.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Our Mission</h2>
            <p>
              To provide an efficient, transparent, and user-friendly waste management system that
              connects citizens, waste collection associations, and municipal administrators in a
              seamless digital ecosystem.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Key Benefits</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Streamlined waste collection request process</li>
              <li>Real-time tracking and status updates</li>
              <li>Data-driven insights for better resource allocation</li>
              <li>Improved coordination between all stakeholders</li>
              <li>Environmental sustainability through efficient waste management</li>
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default About

