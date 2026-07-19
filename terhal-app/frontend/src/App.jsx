import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import TripsGrid from "./components/TripsGrid.jsx";
import ChatWidget from "./components/ChatWidget.jsx";
import Footer from "./components/Footer.jsx";

export default function App() {
  return (
    <div className="min-h-screen bg-dusk">
      <Navbar />
      <main>
        <Hero />
        <TripsGrid />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
