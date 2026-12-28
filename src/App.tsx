import { Automation } from "./components/Automation";
import { Bench } from "./components/Bench";
import { Breakdown } from "./components/Breakdown";
import { Contact } from "./components/Contact";
import { Evolution } from "./components/Evolution";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Journey } from "./components/Journey";
import { LangSwitch } from "./components/LangSwitch";
import { MachineCanvas } from "./components/MachineCanvas";
import { Projects } from "./components/Projects";

const App = () => {
    return (
        <>
            <Header />
            <LangSwitch />
            <MachineCanvas />
            <main>
                <Hero />
                <Breakdown />
                <Bench />
                <Evolution />
                <Automation />
                <Projects />
                <Journey />
            </main>
            <Contact />
        </>
    );
};

export default App;
