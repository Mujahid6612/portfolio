import React from "react";
import Contact from "./Contact";
import Footer from "./Footer";
import MotionBackground from "./MotionBackground";
import ScrollProgress from "./ScrollProgress";
import CareerStack from "./resume/CareerStack";
import ResumeEducation from "./resume/ResumeEducation";
import ResumeHero from "./resume/ResumeHero";
import ResumePrint from "./resume/ResumePrint";
import ResumeProjects from "./resume/ResumeProjects";
import ResumeSkills from "./resume/ResumeSkills";

const ResumeModern = () => (
  <>
    <div className="no-print">
      <MotionBackground />
      <ScrollProgress />
      <main className="overflow-x-clip">
        <ResumeHero />
        <CareerStack />
        <ResumeSkills />
        <ResumeProjects />
        <ResumeEducation />
        <Contact />
      </main>
      <Footer top="#top" />
    </div>
    <ResumePrint />
  </>
);

export default ResumeModern;
