import useSmoothScroll from './hooks/useSmoothScroll'
import Preloader from './components/Preloader'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Showcase from './components/Showcase' // path apne folder ke hisaab se

import Highlights from './components/Highlights'
import Amenities from './components/Amenities'
import FloorPlans from './components/FloorPlans'
import Gallery from './components/Gallery'
import Specifications from './components/Specifications'
import Location from './components/Location'
import Enquiry from './components/Enquiry'
import Footer from './components/Footer'







const Block = ({ id, color }) => (
  <section id={id} className={`flex h-screen items-center justify-center font-display text-4xl ${color}`}>
    {id}
  </section>
)

export default function App() {
  useSmoothScroll()
  return (
    <>
      <Preloader />
      <Navbar />
      <Hero />
      <About />
      <Showcase />
      <Highlights />
      <Amenities />
<FloorPlans />
<Gallery />
<Specifications />
<Location />
<Enquiry />  
<Footer />  </>
  )
}