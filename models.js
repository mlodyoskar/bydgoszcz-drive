// Speeds are in metres per second. Index zero keeps the original GT tune.
export const models = [
  {
    id: 0,
    name: "Brda GT",
    short: "GT",
    type: "Coupé",
    label: "Napęd na tył · kontrolowany drift",
    paint: 0,
    ride: 0,
    radius: 0.358,
    ratios: [11.5, 19, 28, 37, 46, 56, 72],
    tone: 1,
    scale: 1,
    torque: 1,
    brake: 1,
    max: 72,
  },
  {
    id: 1,
    name: "Brda Trail",
    short: "Trail",
    type: "4×4",
    label: "Napęd 4×4 · szybka jazda po trawie i szutrze",
    paint: 5,
    ride: 0.36,
    radius: 0.438,
    ratios: [9, 16, 24, 33, 43, 52, 63],
    tone: 0.735,
    scale: 1,
    torque: 0.956,
    brake: 1.04,
    max: 63,
  },
  {
    id: 2,
    name: "Brda RS",
    short: "RS",
    type: "Sport",
    label: "Na asfalcie · do 2× szybciej niż GT",
    paint: 2,
    ride: 0,
    radius: 0.358,
    ratios: [16, 28, 44, 63, 82, 102, 123, 144],
    tone: 1.278,
    scale: 2,
    torque: 2,
    brake: 1.86,
    max: 144,
  },
  {
    id: 3,
    name: "Brda KX",
    short: "Koparka",
    type: "Koparka",
    label: "X · Start z miejsca    /    Q i E · Ruch ramienia",
    paint: 7,
    ride: 0,
    radius: .407,
    ratios: [22, 38, 61, 87, 118, 148, 181, 210],
    tone: .56,
    scale: 3.48,
    torque: 3.48,
    brake: 3.46,
    max: 210,
  },
]
export const model = (p) => models[p.vehicle] || models[0]
// Optional garage shortcuts use clear starts on a kart circuit, a field
// outside Niemcz, the straight on Grunwaldzka and the EPBY runway. Switching the car
// by itself never moves the player.
export const trials = [
  ["Kartodrom", 4213.7, 835.9, -1.695],
  ["Niemcz · trawa", 2479, -7288, 3.92699],
  ["Grunwaldzka · prosta", -4037.8, -1902.4, -1.13295],
  ["Pas 08 · lotnisko", -2619.8596, 3295.9745, 1.43179225],
]
// The lifted 4×4 and the KX crawler share the loose-ground grip table.
// It trades a little acceleration on asphalt for traction on loose ground.
export const allTerrain = [
  [0.952, 0, 1, 0.047],
  [0.952, 0.127, 0.973, 0.443],
  [0.948, 0.088, 1.08, 0.491],
  [0.914, 0.123, 1.07, 0.375],
  [0.931, 0.097, 0.96, 0.172],
  [0.816, 0.214, 1, 0.502],
]
export function transmission(p, speed) {
  const ratios = model(p).ratios
  let i = 0
  while (i < ratios.length - 1 && speed >= ratios[i]) i++
  p.gear = i + 1
  return speed / ratios[i]
}
