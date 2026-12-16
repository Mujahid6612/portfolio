import Head from "next/head";
import React from "react";
import Footer from "../../components/Footer";
import MotionBackground from "../../components/MotionBackground";
import ProjectDetail from "../../components/ProjectDetail";
import { allProjects } from "../../data/projects";

/** One page per project in data/recentProjects.js and data/olderProjects.js */
const ProjectPage = ({ slug }) => {
  const index = allProjects.findIndex((p) => p.slug === slug);
  const project = allProjects[index];
  return (
    <>
      <Head>
        <title>{`${project.title} | Mujahid Ali`}</title>
        <meta name="description" content={project.description} />
        <link rel="icon" href="/fav.png" />
      </Head>
      <MotionBackground />
      <ProjectDetail key={slug} project={project} next={allProjects[(index + 1) % allProjects.length]} />
      <Footer />
    </>
  );
};

export function getStaticPaths() {
  return {
    paths: allProjects.map((p) => ({ params: { slug: p.slug } })),
    fallback: false,
  };
}

export function getStaticProps({ params }) {
  return { props: { slug: params.slug } };
}

export default ProjectPage;
