import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Stack from "./components/Stack";
import Contact from "./components/Contact";
import PrintResume from "./components/PrintResume";

export default function App() {
  return (
    <>
      <div className="screen">
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main">
          <Hero />
          <About />
          <Experience />
          <Projects />
          <Stack />
          <Contact />
        </main>
      </div>
      <PrintResume />
    </>
  );
}
