/// <reference types="web-bluetooth" />

export interface ShoesData {
  steps: number;
  distance: number;
  calories: number;
  pressure: number;
  toePrintCheck: boolean;
}

class SmartShoesConnection {
  private device: BluetoothDevice | null = null;
  private server: BluetoothRemoteGATTServer | null = null;

  async connect(): Promise<boolean> {
    this.device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: ["battery_service", "device_information"],
    });

    this.server = await this.device.gatt?.connect();
    return true;
  }

  async readData(): Promise<ShoesData> {
    // SIMULATION — tu vas remplacer par les vraies caractéristiques
    return {
      steps: Math.floor(Math.random() * 5),
      distance: Math.random(),
      calories: Math.random(),
      pressure: Math.random() * 200,
      toePrintCheck: true,
    };
  }
}

export const smartShoes = new SmartShoesConnection();