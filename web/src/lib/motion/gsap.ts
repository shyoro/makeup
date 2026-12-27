// GSAP with the plugin the scroll story uses, registered once. Scene scripts
// import from here, never from 'gsap' directly.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
