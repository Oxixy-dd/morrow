export function randomOtherTrack(current: number, count: number, random: () => number = Math.random): number {
  if (count <= 1) return 0;
  const choice = Math.min(count - 2, Math.max(0, Math.floor(random() * (count - 1))));
  return choice >= current ? choice + 1 : choice;
}
