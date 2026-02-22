export function computeIMC(weight: number, heightCm: number) {
  const height = heightCm / 100;
  return Number((weight / (height * height)).toFixed(2));
}

export function dailyCalories(weight: number, height: number, age: number, gender: "male" | "female") {
  const s = gender === "male" ? 5 : -161;
  return Math.round((10 * weight) + (6.25 * height) - (5 * age) + s);
}

export function generateFitnessProgram(goal: string) {
  if (goal === "lose_weight") {
    return `
Jour 1: 45 min marche rapide + 10 min étirements
Jour 2: 30 min HIIT modéré + 20 squats
Jour 3: 50 min marche + abdos 3x20
Jour 4: Repos actif (étirements)
Jour 5: 40 min course lente
Jour 6: 30 min HIIT + gainage 3x45s
Jour 7: Marche libre 30 min
`;
  }

  if (goal === "gain_muscle") {
    return `
Jour 1: Leg day + 30 min marche
Jour 2: Chest/Triceps + abdos
Jour 3: Dos/Biceps + 20 min cardio
Jour 4: Repos
Jour 5: Épaules + HIIT 10 min
Jour 6: Full body circuit
Jour 7: Marche 45 min
`;
  }

  return `
Jour 1: Marche 30 min
Jour 2: Cardio 20 min
Jour 3: Repos
Jour 4: Yoga / mobilité
Jour 5: Marche 40 min
Jour 6: Abdos + gainage
Jour 7: Marche libre
`;
}