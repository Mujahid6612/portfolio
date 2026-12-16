import { MotionConfig } from "framer-motion";
import Navbar from "../components/Navbar";
import "../styles/globals.css";

function MyApp({ Component, pageProps }) {
  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <Component {...pageProps} />
    </MotionConfig>
  );
}

export default MyApp;
