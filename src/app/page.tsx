import Nav from "@/components/Nav";
import PageMotion from "@/components/PageMotion";
import SmoothScroll from "@/components/SmoothScroll";
import Contact from "@/components/sections/Contact";
import Education from "@/components/sections/Education";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import { portfolioData as data } from "@/lib/data";
import { dateToIndex } from "@/lib/months";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SmoothScroll />
      <Nav name={data.name} resume={data.resume} />
      <main id="main">
        <Hero data={data} />
        <Projects projects={data.projects} />
        <Experience roles={data.experience} builtAt={dateToIndex(new Date())} />
        <Skills skills={data.skills} />
        <Education education={data.education} />
        <Contact data={data} />
      </main>
      <PageMotion />
    </>
  );
}
