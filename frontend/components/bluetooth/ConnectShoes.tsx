"use client";

import { useState, useRef } from "react";
import { AutoRewardShoes } from "./AutoRewardShoes";

export function ConnectShoes() {
  const [device, setDevice] = useState(null);
  const [steps, setSteps] = useState(0);
  const [pressure, setPressure] = useState(0);
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState("Non connecté");

  // ---- SIMULATION ----
  const [simulating, setSimulating] = useState(false);
  const [simulatedSteps, setSimulatedSteps] = useState(0);
  const simulationIntervalRef = useRef(null);

  // ---- UUID BLE ----
  const SERVICE_UUID = "0000ff10-0000-1000-8000-00805f9b34fb";
  const STEPS_UUID = "0000ff11-0000-1000-8000-00805f9b34fb";
  const PRESSURE_UUID = "0000ff12-0000-1000-8000-00805f9b34fb";

  // ---- BLUETOOTH REAL ----
  const connect = async () => {
    try {
      if (!navigator.bluetooth) {
        setStatus("❌ Bluetooth non supporté");
        return;
      }

      setStatus("🔍 Recherche…");

      // @ts-ignore
      const dev = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: "HederaShoes" }],
        optionalServices: [SERVICE_UUID],
      });

      setDevice(dev);
      setStatus("Connexion…");

      const server = await dev.gatt.connect();
      setConnected(true);
      setStatus("✅ Connecté");

      const service = await server.getPrimaryService(SERVICE_UUID);

      // Steps
      const stepsChar = await service.getCharacteristic(STEPS_UUID);
      await stepsChar.startNotifications();
      stepsChar.addEventListener("characteristicvaluechanged", (event) => {
        const val = (event.target as any).value.getUint32(0, true);
        setSteps(val);
      });

      // Pressure
      const pressureChar = await service.getCharacteristic(PRESSURE_UUID);
      await pressureChar.startNotifications();
      pressureChar.addEventListener("characteristicvaluechanged", (event) => {
        const val = (event.target as any).value.getUint16(0, true);
        setPressure(val);
      });

    } catch (err: any) {
      const msg = err?.message || String(err);

      // User cancelled the chooser -> not an actual error we need to spam the console with
      if (err && (err.name === 'NotFoundError' || msg.includes('User cancelled') || msg.toLowerCase().includes('cancelled'))) {
        setStatus("Annulé par l'utilisateur");
        return;
      }

      console.error(err);
      setStatus("❌ Erreur : " + msg);
    }
  };

  // ---- SIMULATION : START ----
  const startSimulation = () => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
    }

    setSimulating(true);
    setStatus("🧪 Simulation en cours…");
    setSimulatedSteps(0);

    // 👉 active AutoReward même sans Bluetooth
    setDevice({ simulated: true });

    simulationIntervalRef.current = setInterval(() => {
      setSimulatedSteps(prev => prev + Math.floor(Math.random() * 5) + 1);
    }, 1000);
  };

  // ---- SIMULATION : STOP ----
  const stopSimulation = () => {
    setSimulating(false);
    setStatus("Simulation arrêtée");

    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }

    // injecte steps simulés dans le système réel
    setSteps(simulatedSteps);
    setPressure(60); // pression standard en simulation

    // NE PAS désactiver device → AutoReward reste actif
  };


  return (
    <div className="space-y-4 p-4 rounded-lg">
      <h2 className="text-xl font-bold text-white">Smart Shoes (Bluetooth + Simulation)</h2>
      <p className="text-sm text-gray-400">{status}</p>

      {/* --- Buttons --- */}
      <div className="flex gap-3 flex-wrap">

        {/* REAL BLUETOOTH */}
        {!connected && (
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
            onClick={connect}
          >
            🔵 Connecter Bluetooth
          </button>
        )}

        {/* SIMULATION */}
        {!simulating ? (
          <button
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition-colors"
            onClick={startSimulation}
          >
            ▶️ Start Simulation
          </button>
        ) : (
          <button
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
            onClick={stopSimulation}
          >
            ⏹ Stop Simulation
          </button>
        )}
      </div>

      {/* --- Display Data --- */}
      <div className="text-gray-200">
        <p>👟 Steps : <b className="text-neon-green">{steps}</b></p>

        {simulating && (
          <p className="text-xs text-gray-500">
            (Simulés : {simulatedSteps})
          </p>
        )}

        <p>🦶 Pressure : <b className="text-neon-blue">{pressure}</b></p>
      </div>

      {/* --- AutoReward --- */}
      <AutoRewardShoes device={device} steps={steps} pressure={pressure} />
    </div>
  );
}