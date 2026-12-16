import { recentProjects } from "./recentProjects";
import { olderProjects } from "./olderProjects";

/** Every project, newest first. Used by the detail pages and the stats. */
export const allProjects = [...recentProjects, ...olderProjects];
