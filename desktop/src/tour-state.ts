import { create } from "zustand";

/** Whether Qloudy is showing someone around (tour.tsx). Kept apart, so a button that starts it doesn't load it. */
export const useTour = create(() => ({ on: false }));
export const startTour = () => useTour.setState({ on: true });
