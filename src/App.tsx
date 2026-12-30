import { useEffect } from "react";
import { Automation } from "./components/Automation";
import { Bench } from "./components/Bench";
import { Breakdown } from "./components/Breakdown";
import { Contact } from "./components/Contact";
import { Evolution } from "./components/Evolution";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Journey } from "./components/Journey";
import { LangSwitch } from "./components/LangSwitch";
import { MachineRun } from "./components/MachineRun";
import { Projects } from "./components/Projects";
import { usePageTint } from "./hooks/usePageTint";
import { listenForTaps } from "./sound/sound";

const App = () => {
    usePageTint();
    useEffect(listenForTaps, []);

    return (
        <>
            <Header />
            <LangSwitch />
            <main>
                <MachineRun>
                    <Hero />
                    <Breakdown />
                    <Bench />
                </MachineRun>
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
