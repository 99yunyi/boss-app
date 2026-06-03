export function calculatePoints(
  durationMinutes: number,
  hourlyRate: number,
  taskWeight: number,
  roundPoints: boolean
): number {
  const durationHours = durationMinutes / 60
  const points = durationHours * hourlyRate * taskWeight
  return roundPoints ? Math.round(points) : points
}
