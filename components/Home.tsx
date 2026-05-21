import React, { useEffect } from 'react';
import Hero from './Hero';
import Projects from './Projects';

const Home: React.FC = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <main>
            <Hero />
            <Projects />
        </main>
    );
};

export default Home;
