import { AiFillPhone, AiOutlineMail, AiOutlineWhatsApp } from "react-icons/ai";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { resumeProfile } from "./resumeProfile";

const profileLink = (label) => resumeProfile.links.find((l) => l.label === label).href;

/** Built from resumeProfile, so the menu, contact section and resume always match */
export const contactLinks = [
  { label: "Email", value: resumeProfile.email, href: `mailto:${resumeProfile.email}`, Icon: AiOutlineMail },
  { label: "LinkedIn", value: "mujahid-ali", href: profileLink("LinkedIn"), Icon: FaLinkedinIn, external: true },
  { label: "GitHub", value: "Mujahid6612", href: profileLink("GitHub"), Icon: FaGithub, external: true },
  {
    label: "WhatsApp",
    value: resumeProfile.phoneDisplay,
    href: `https://wa.me/${resumeProfile.phoneTel.replace("+", "")}`,
    Icon: AiOutlineWhatsApp,
    external: true,
  },
  { label: "Phone", value: resumeProfile.phoneDisplay, href: `tel:${resumeProfile.phoneTel}`, Icon: AiFillPhone },
];

export const externalProps = (external) => (external ? { target: "_blank", rel: "noopener noreferrer" } : {});
