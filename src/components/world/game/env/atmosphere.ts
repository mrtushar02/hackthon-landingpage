/**
 * Shared atmosphere state — lerped by the intro timeline.
 * dusk: 0 = night (intro opening), 1 = golden sunset (gameplay).
 * fogDensity: extra fog during cloud transitions.
 * cloud: 0..1 bright cloud-plane whiteout for the intro journey.
 */
export const atmosphere = {
  dusk: 0,
  fogDensity: 0,
  cloud: 0,
};
