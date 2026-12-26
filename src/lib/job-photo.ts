/**
 * Our job photos carry a printed logo, at the bottom of most and at the top of
 * the Triple Time set. A 4:3 crop from the other edge leaves it out.
 */
export const jobPhotoCrop = (path: string | null | undefined) =>
  path?.includes("/triple-time-") ? "object-bottom" : "object-top";
