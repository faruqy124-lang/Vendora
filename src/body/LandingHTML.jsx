import { Header } from '../components/Header'
import { BodyContent } from './LandingPage'
import { Footer } from '../components/footer/Footer'

const LandingHTML = () => {
  return (
    <div className="landing-page">
             <Header />
              <BodyContent />
              <Footer />
    </div>
  )
}

export default LandingHTML
