import { About } from "./components/About";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Island } from "./components/Island";
import { Journey } from "./components/Journey";
import { Marquee } from "./components/Marquee";
import { Projects } from "./components/Projects";
import { Showcase } from "./components/Showcase";

const App = () => {
    return (
        <>
            <Island />
            <Hero />
            <Showcase />
            <Projects />
            <Marquee />
            <Journey />
            <About />
            <Contact />
            <Footer />
        </>
    );
};

export default App;
