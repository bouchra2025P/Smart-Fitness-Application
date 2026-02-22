"use client";

import { useState } from "react";
import { computeIMC, dailyCalories, generateFitnessProgram } from "@/lib/ai/plan";
import { submitAIPlan } from "@/lib/hedera/ai";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Brain, Activity, Target, Zap, Dna, Scale, Ruler, Calendar } from "lucide-react";
import { motion } from "framer-motion";

export default function AIPlanPage() {
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(175);
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [goal, setGoal] = useState("lose_weight");
  const [loading, setLoading] = useState(false);

  const [plan, setPlan] = useState<any>(null);

  const generate = async () => {
    setLoading(true);
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1500));

    const imc = computeIMC(weight, height);
    const calories = dailyCalories(weight, height, age, gender);
    const program = generateFitnessProgram(goal);

    const userID = localStorage.getItem("hederaID") || "unknown";

    const data = {
      userID,
      imc,
      caloriesDaily: calories,
      program,
      goal,
    };

    const hash = await submitAIPlan(data);
    setPlan({ ...data, hash });
    setLoading(false);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2 flex items-center justify-center gap-3">
          <Brain className="w-10 h-10 text-neon-purple" />
          AI <span className="text-neon-purple">Trainer</span>
        </h1>
        <p className="text-gray-400">Generate a personalized fitness plan powered by Hedera & AI</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Form */}
        <Card variant="glass" className="p-6 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Dna className="w-5 h-5 text-neon-blue" /> Biometrics
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-gray-400 uppercase">Weight (kg)</label>
              <Input
                type="number"
                icon={<Scale className="w-4 h-4" />}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-gray-400 uppercase">Height (cm)</label>
              <Input
                type="number"
                icon={<Ruler className="w-4 h-4" />}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-gray-400 uppercase">Age</label>
              <Input
                type="number"
                icon={<Calendar className="w-4 h-4" />}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-gray-400 uppercase">Gender</label>
              <select
                className="flex h-10 w-full rounded-md border border-white/10 bg-black/20 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-gray-400 uppercase">Goal</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "lose_weight", label: "Lose Weight" },
                { id: "gain_muscle", label: "Gain Muscle" },
                { id: "maintain", label: "Maintain" }
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setGoal(opt.id)}
                  className={`px-3 py-2 rounded text-xs font-bold transition-all ${goal === opt.id
                      ? "bg-neon-purple text-black shadow-[0_0_10px_rgba(188,19,254,0.5)]"
                      : "bg-white/5 text-gray-400 hover:bg-white/10"
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={generate}
            variant="neon"
            className="w-full"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Brain className="w-4 h-4 animate-pulse" /> Processing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4" /> Generate Plan
              </span>
            )}
          </Button>
        </Card>

        {/* Results Display */}
        <div className="space-y-6">
          {plan ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <Card variant="neon" className="p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-neon-green" /> Your Analysis
                </h2>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-black/40 p-3 rounded-lg border border-white/10">
                    <p className="text-xs text-gray-400 uppercase">BMI Score</p>
                    <p className="text-2xl font-mono text-neon-blue">{plan.imc}</p>
                  </div>
                  <div className="bg-black/40 p-3 rounded-lg border border-white/10">
                    <p className="text-xs text-gray-400 uppercase">Daily Calories</p>
                    <p className="text-2xl font-mono text-neon-yellow">{plan.caloriesDaily} kcal</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-gray-400 uppercase">Recommended Program</p>
                  <div className="bg-black/40 p-4 rounded-lg border border-white/10 font-mono text-sm text-gray-300 whitespace-pre-wrap">
                    {plan.program}
                  </div>
                </div>
              </Card>

              <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono bg-black/20 p-2 rounded border border-white/5">
                <Activity className="w-3 h-3" />
                Verified on Hedera Hashgraph: {plan.hash.substring(0, 20)}...
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex items-center justify-center p-12 border-2 border-dashed border-white/10 rounded-xl">
              <div className="text-center text-gray-500">
                <Brain className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>Enter your biometrics to generate<br />an AI-optimized fitness plan.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}