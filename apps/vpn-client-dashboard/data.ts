/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { VpnServer, VpnProtocol } from "./types";

export const DEFAULT_SERVERS: VpnServer[] = [
  {
    id: "is-rek",
    name: "Reykjavik - SecureTunnel 1",
    city: "Reykjavik",
    country: "Iceland",
    continent: "Europe",
    flag: "🇮🇸",
    ip: "185.112.144.12",
    ping: 42,
    load: 18,
    recommended: true
  },
  {
    id: "ch-zrh",
    name: "Zurich - PrivacyGuard",
    city: "Zurich",
    country: "Switzerland",
    continent: "Europe",
    flag: "🇨🇭",
    ip: "109.202.107.5",
    ping: 32,
    load: 28,
    recommended: true
  },
  {
    id: "de-fra",
    name: "Frankfurt - CoreNode 4",
    city: "Frankfurt",
    country: "Germany",
    continent: "Europe",
    flag: "🇩🇪",
    ip: "46.165.210.17",
    ping: 28,
    load: 64
  },
  {
    id: "us-nyc",
    name: "New York - Atlantic Gate",
    city: "New York",
    country: "United States",
    continent: "North America",
    flag: "🇺🇸",
    ip: "192.241.130.88",
    ping: 15,
    load: 72,
    recommended: true
  },
  {
    id: "us-sfo",
    name: "San Francisco - Pacific Hub",
    city: "San Francisco",
    country: "United States",
    continent: "North America",
    flag: "🇺🇸",
    ip: "104.248.62.14",
    ping: 12,
    load: 55
  },
  {
    id: "jp-nrt",
    name: "Tokyo - SakuraNet",
    city: "Tokyo",
    country: "Japan",
    continent: "Asia",
    flag: "🇯🇵",
    ip: "210.140.10.45",
    ping: 98,
    load: 42
  },
  {
    id: "sg-sin",
    name: "Singapore - Merlion Express",
    city: "Singapore",
    country: "Singapore",
    continent: "Asia",
    flag: "🇸🇬",
    ip: "128.199.200.5",
    ping: 112,
    load: 49
  },
  {
    id: "gb-lon",
    name: "London - Thames Core",
    city: "London",
    country: "United Kingdom",
    continent: "Europe",
    flag: "🇬🇧",
    ip: "178.62.50.32",
    ping: 24,
    load: 61
  },
  {
    id: "br-sao",
    name: "São Paulo - Samba Speed",
    city: "São Paulo",
    country: "Brazil",
    continent: "South America",
    flag: "🇧🇷",
    ip: "191.252.110.14",
    ping: 145,
    load: 35
  },
  {
    id: "au-syd",
    name: "Sydney - Harbour Link",
    city: "Sydney",
    country: "Australia",
    continent: "Oceania",
    flag: "🇦🇺",
    ip: "13.236.14.88",
    ping: 180,
    load: 31
  }
];

export const PROTOCOLS_METADATA = {
  [VpnProtocol.WIREGUARD]: {
    name: "WireGuard",
    tagline: "Ultrafast & Modern",
    description: "Extremely lightweight state-of-the-art cryptography. Highest download/upload speeds and instant connection handshake times.",
    speedMultiplier: 1.0,
    latencyOverhead: 0,
    securityRating: 5
  },
  [VpnProtocol.OPENVPN]: {
    name: "OpenVPN (UDP/TCP)",
    tagline: "Versatile & Highly Secure",
    description: "Industry-standard open-source protocol. Offers superior customizability and bypasses strict firewalls, with small speed overhead.",
    speedMultiplier: 0.82,
    latencyOverhead: 8,
    securityRating: 5
  },
  [VpnProtocol.IKEV2]: {
    name: "IKEv2 / IPsec",
    tagline: "Excellent Mobile Resilience",
    description: "Maintains VPN connections seamlessly when switching between Cellular and Wi-Fi networks. Great for dynamic environments.",
    speedMultiplier: 0.88,
    latencyOverhead: 4,
    securityRating: 4
  }
};

export const TRACKER_SAMPLES = [
  "google-analytics.com/collect",
  "connect.facebook.net/en_US/fbevents.js",
  "doubleclick.net/pagead/ads",
  "adnxs.com/seg?add=1&t=2",
  "scorecardresearch.com/beacon.js",
  "hotjar.com/api/v2/hotjar.js",
  "crazyegg.com/pages/scripts/tracking.js",
  "mixpanel.com/track",
  "ads.tiktok.com/i18n/pixel/sdk.js",
  "snapchat.com/pixel/snapads.js",
  "amazon-adsystem.com/e/dtb",
  "criteo.com/delivery/r/a/js",
  "taboola.com/libtrc",
  "outbrain.com/claim"
];

export const TRACKER_CATEGORIES: Array<"Analytics" | "Social" | "Advertising" | "Tracker"> = [
  "Analytics",
  "Social",
  "Advertising",
  "Tracker"
];
