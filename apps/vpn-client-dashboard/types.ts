/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VpnServer {
  id: string;
  name: string;
  city: string;
  country: string;
  continent: string;
  flag: string;
  ip: string;
  ping: number; // Simulated base latency in ms
  load: number; // Simulated capacity load percentage
  recommended?: boolean;
}

export enum ConnectionStatus {
  DISCONNECTED = "disconnected",
  CONNECTING = "connecting",
  CONNECTED = "connected",
  DISCONNECTING = "disconnecting"
}

export enum VpnProtocol {
  WIREGUARD = "WireGuard",
  OPENVPN = "OpenVPN",
  IKEV2 = "IKEv2"
}

export interface SpeedTestData {
  ping: number | null;
  download: number | null;
  upload: number | null;
  phase: "idle" | "pinging" | "downloading" | "uploading" | "completed";
  progress: number; // 0 to 100 percentage
  currentValue: number; // real-time value during simulation
}

export interface BlockedTracker {
  id: string;
  timestamp: string;
  url: string;
  category: "Analytics" | "Social" | "Advertising" | "Tracker";
}
