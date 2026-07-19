import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Home from "./pages/Home/Home";
import MyPlaces from "./pages/MyPlaces/MyPlaces";
import About from "./pages/About/About";
import Contact from "./pages/Contact/Contact";

// App.jsx is the "shell" of the whole site.
// The Navbar is placed OUTSIDE <Routes>, so it stays visible on every
// page. <Routes> then swaps out only the <main> content below it
// depending on the current URL.
function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/my-places" element={<MyPlaces />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </>
  );
}

export default App;
