import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

// Loaded only for desktop visitors who have opted into motion.
gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger, Lenis }
