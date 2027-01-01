// scripts/tick.ts
import { readFileSync, writeFileSync, existsSync } from "node:fs";

// src/data/seed.ts
var GRID_W = 80;
var GRID_H = 60;
var MIN_PER_DAY = 1440;
var DEFAULT_CITIZENS = 40;
var MIN_CITIZENS = 4;
var MAX_CITIZENS = 40;
var ENTITY_CAP = 60;
function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function bldg(id, nameAr, kind, x, y, w, h, extra = {}) {
  return {
    id,
    nameAr,
    kind,
    x,
    y,
    w,
    h,
    doorX: x + Math.floor(w / 2),
    doorY: y + h + 1,
    capacity: 4,
    ownerId: null,
    upkeep: 20,
    openFrom: 7 * 60,
    openTo: 21 * 60,
    jobs: [],
    color: "#243255",
    icon: "\u{1F3E2}",
    ...extra
  };
}
function buildBuildings() {
  return [
    // ---- Residential district (north-west) --------------------------------
    bldg("studio1", "\u0627\u0633\u062A\u0648\u062F\u064A\u0648 \u0661", "housing", 2, 2, 6, 5, { rent: 55, capacity: 1, color: "#2b3350", icon: "\u{1F3E0}", upkeep: 10 }),
    bldg("studio2", "\u0627\u0633\u062A\u0648\u062F\u064A\u0648 \u0662", "housing", 9, 2, 6, 5, { rent: 55, capacity: 1, color: "#2b3350", icon: "\u{1F3E0}", upkeep: 10 }),
    bldg("studio3", "\u0627\u0633\u062A\u0648\u062F\u064A\u0648 \u0663", "housing", 16, 2, 6, 5, { rent: 58, capacity: 1, color: "#2b3350", icon: "\u{1F3E0}", upkeep: 10 }),
    bldg("villa1", "\u0641\u064A\u0644\u0627 \u0627\u0644\u0646\u062E\u0628\u0629", "housing", 23, 2, 8, 6, { rent: 260, capacity: 1, color: "#3b2f5e", icon: "\u{1F3DB}\uFE0F", upkeep: 45 }),
    bldg("villa2", "\u0641\u064A\u0644\u0627 \u0627\u0644\u064A\u0627\u0633\u0645\u064A\u0646", "housing", 32, 2, 8, 6, { rent: 240, capacity: 1, color: "#3b2f5e", icon: "\u{1F3DB}\uFE0F", upkeep: 45 }),
    bldg("apt1", "\u0639\u0645\u0627\u0631\u0629 \u0661", "housing", 2, 9, 8, 6, { rent: 90, capacity: 2, color: "#2d3a5c", icon: "\u{1F3E2}", upkeep: 20 }),
    bldg("apt2", "\u0639\u0645\u0627\u0631\u0629 \u0662", "housing", 11, 9, 8, 6, { rent: 90, capacity: 2, color: "#2d3a5c", icon: "\u{1F3E2}", upkeep: 20 }),
    bldg("apt3", "\u0639\u0645\u0627\u0631\u0629 \u0663", "housing", 20, 9, 8, 6, { rent: 95, capacity: 2, color: "#2d3a5c", icon: "\u{1F3E2}", upkeep: 20 }),
    bldg("shelter", "\u0645\u0623\u0648\u0649 \u0627\u0644\u0637\u0648\u0627\u0631\u0626", "housing", 29, 9, 10, 5, { rent: 0, capacity: 4, color: "#4a3b2a", icon: "\u26FA", upkeep: 5 }),
    // ---- Industrial & employment hub (north-east) -------------------------
    bldg("bakery", "\u0627\u0644\u0645\u062E\u0628\u0632 \u0627\u0644\u0645\u0631\u0643\u0632\u064A", "work", 43, 2, 9, 6, {
      color: "#5a4326",
      icon: "\u{1F35E}",
      openFrom: 5 * 60,
      openTo: 18 * 60,
      jobs: [
        { id: "baker", title: "\u062E\u0628\u0651\u0627\u0632", wage: 55, slots: 1, taken: [] },
        { id: "baker-help", title: "\u0645\u0633\u0627\u0639\u062F \u0641\u0631\u0646", wage: 40, slots: 1, taken: [] }
      ]
    }),
    bldg("workshop", "\u0648\u0631\u0634\u0629 \u0627\u0644\u062A\u0642\u0646\u064A\u0629 \u0648\u0627\u0644\u062A\u062C\u0645\u064A\u0639", "work", 53, 2, 9, 6, {
      color: "#254a52",
      icon: "\u{1F527}",
      openFrom: 7 * 60,
      openTo: 19 * 60,
      jobs: [
        { id: "engineer", title: "\u0645\u0647\u0646\u062F\u0633 \u0648\u0631\u0634\u0629", wage: 95, slots: 1, taken: [] },
        { id: "assembler", title: "\u0641\u0646\u064A \u062A\u062C\u0645\u064A\u0639", wage: 60, slots: 1, taken: [] },
        { id: "workshop-labor", title: "\u0639\u0627\u0645\u0644 \u0648\u0631\u0634\u0629", wage: 45, slots: 1, taken: [] }
      ]
    }),
    bldg("farm", "\u0627\u0644\u0645\u0632\u0631\u0639\u0629 \u0627\u0644\u062D\u0636\u0631\u064A\u0629", "work", 63, 2, 14, 8, {
      color: "#2a5232",
      icon: "\u{1F331}",
      openFrom: 5 * 60,
      openTo: 19 * 60,
      jobs: [
        { id: "farmer", title: "\u0645\u0632\u0627\u0631\u0639\u0629", wage: 50, slots: 1, taken: [] },
        { id: "harvester", title: "\u0639\u0627\u0645\u0644 \u062D\u0635\u0627\u062F", wage: 38, slots: 2, taken: [] }
      ]
    }),
    bldg("construction", "\u0645\u0648\u0642\u0639 \u0627\u0644\u0628\u0646\u0627\u0621", "work", 43, 10, 9, 6, {
      color: "#5c4a2c",
      icon: "\u{1F3D7}\uFE0F",
      openFrom: 6 * 60,
      openTo: 18 * 60,
      jobs: [
        { id: "foreman", title: "\u0645\u0642\u0627\u0648\u0644", wage: 100, slots: 1, taken: [] },
        { id: "daylabor", title: "\u0639\u0627\u0645\u0644 \u064A\u0648\u0645\u064A\u0629", wage: 35, slots: 3, taken: [] }
      ]
    }),
    bldg("clinic", "\u0639\u064A\u0627\u062F\u0629 \u0627\u0644\u0645\u062F\u064A\u0646\u0629", "work", 53, 10, 9, 6, {
      color: "#4a2540",
      icon: "\u{1F3E5}",
      openFrom: 0,
      openTo: 1440,
      jobs: [
        { id: "doctor", title: "\u0637\u0628\u064A\u0628\u0629", wage: 90, slots: 1, taken: [] },
        { id: "nurse", title: "\u0645\u0645\u0631\u0636", wage: 55, slots: 1, taken: [] }
      ]
    }),
    bldg("security", "\u0642\u0633\u0645 \u0627\u0644\u0623\u0645\u0646", "work", 63, 10, 8, 6, {
      color: "#2f3a55",
      icon: "\u{1F694}",
      openFrom: 0,
      openTo: 1440,
      jobs: [
        { id: "guard", title: "\u062D\u0627\u0631\u0633", wage: 70, slots: 1, taken: [] },
        { id: "cop", title: "\u0634\u0631\u0637\u064A", wage: 65, slots: 1, taken: [] }
      ]
    }),
    // ---- Central plaza + billboard ---------------------------------------
    bldg("billboard", "\u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0643\u0628\u0631\u0649", "billboard", 34, 24, 12, 6, { color: "#111827", icon: "\u{1F4FA}", openFrom: 0, openTo: 1440 }),
    // ---- Commercial market ------------------------------------------------
    bldg("stallA", "\u0628\u0633\u0637\u0629 \u0643\u0631\u064A\u0645", "market", 20, 31, 7, 4, {
      color: "#5b3b1e",
      icon: "\u{1F9FA}",
      ownerId: "c2",
      stallCommodity: "food",
      upkeep: 15,
      jobs: [{ id: "vendorA", title: "\u0628\u0627\u0626\u0639", wage: 42, slots: 1, taken: [] }]
    }),
    bldg("stallB", "\u0628\u0633\u0637\u0629 \u0633\u0627\u0631\u0629", "market", 29, 31, 7, 4, {
      color: "#5b1e46",
      icon: "\u{1F457}",
      ownerId: "c8",
      stallCommodity: "clothes",
      upkeep: 15,
      jobs: [{ id: "vendorB", title: "\u0628\u0627\u0626\u0639\u0629", wage: 42, slots: 1, taken: [] }]
    }),
    bldg("stallC", "\u0628\u0633\u0637\u0629 \u0631\u064A\u0645", "market", 38, 31, 7, 4, {
      color: "#1e4a5b",
      icon: "\u{1F4E6}",
      ownerId: "c12",
      stallCommodity: "tools",
      upkeep: 15,
      jobs: [{ id: "vendorC", title: "\u0628\u0627\u0626\u0639", wage: 42, slots: 1, taken: [] }]
    }),
    bldg("stallD", "\u0628\u0633\u0637\u0629 \u0627\u0644\u0628\u0644\u062F\u064A\u0629", "market", 47, 31, 7, 4, {
      color: "#3b3b1e",
      icon: "\u{1F48A}",
      stallCommodity: "medicine",
      upkeep: 12,
      jobs: [{ id: "vendorD", title: "\u0628\u0627\u0626\u0639 \u0628\u0644\u062F\u064A\u0629", wage: 40, slots: 1, taken: [] }]
    }),
    // ---- Leisure ----------------------------------------------------------
    bldg("park", "\u0627\u0644\u062D\u062F\u064A\u0642\u0629 \u0627\u0644\u0645\u0631\u0643\u0632\u064A\u0629", "leisure", 2, 22, 14, 10, { color: "#1f4530", icon: "\u{1F333}", openFrom: 0, openTo: 1440, capacity: 12 }),
    bldg("cafe", "\u0627\u0644\u0643\u0627\u0641\u064A\u0647", "leisure", 58, 24, 10, 6, {
      color: "#4a3325",
      icon: "\u2615",
      openFrom: 7 * 60,
      openTo: 24 * 60,
      jobs: [
        { id: "community", title: "\u0645\u0646\u0634\u0651\u0637\u0629 \u0645\u062C\u062A\u0645\u0639\u064A\u0629", wage: 60, slots: 1, taken: [] },
        { id: "barista", title: "\u0628\u0627\u0631\u064A\u0633\u062A\u0627", wage: 40, slots: 1, taken: [] }
      ]
    }),
    // ---- Civic, finance, education ---------------------------------------
    bldg("bank", "\u0627\u0644\u0628\u0646\u0643 \u0648\u0645\u0643\u062A\u0628 \u0627\u0644\u0627\u0626\u062A\u0645\u0627\u0646", "civic", 2, 37, 10, 7, {
      color: "#243a4a",
      icon: "\u{1F3E6}",
      openFrom: 8 * 60,
      openTo: 18 * 60,
      jobs: [
        { id: "analyst", title: "\u0645\u062D\u0644\u0644 \u0645\u0627\u0644\u064A", wage: 85, slots: 1, taken: [] },
        { id: "teller", title: "\u0645\u0648\u0638\u0641 \u0635\u0631\u0627\u0641\u0629", wage: 55, slots: 1, taken: [] }
      ]
    }),
    bldg("registry", "\u0633\u062C\u0644 \u0627\u0644\u0632\u0648\u0627\u062C", "civic", 14, 37, 9, 6, {
      color: "#4a2440",
      icon: "\u{1F48D}",
      openFrom: 9 * 60,
      openTo: 17 * 60,
      jobs: [{ id: "registrar", title: "\u0645\u0648\u062B\u0651\u0642", wage: 50, slots: 1, taken: [] }]
    }),
    bldg("court", "\u0627\u0644\u0645\u062D\u0643\u0645\u0629", "civic", 25, 37, 11, 7, {
      color: "#3a3350",
      icon: "\u2696\uFE0F",
      openFrom: 9 * 60,
      openTo: 16 * 60,
      jobs: [
        { id: "judge", title: "\u0642\u0627\u0636\u064A", wage: 80, slots: 1, taken: [] },
        { id: "clerk", title: "\u0643\u0627\u062A\u0628 \u0645\u062D\u0643\u0645\u0629", wage: 45, slots: 1, taken: [] }
      ]
    }),
    bldg("detention", "\u0645\u0631\u0643\u0632 \u0627\u0644\u0627\u062D\u062A\u062C\u0627\u0632", "civic", 38, 37, 9, 6, {
      color: "#3a2a2a",
      icon: "\u{1F512}",
      openFrom: 0,
      openTo: 1440,
      jobs: [{ id: "warden", title: "\u0633\u062C\u0651\u0627\u0646", wage: 55, slots: 1, taken: [] }]
    }),
    bldg("school", "\u0645\u062F\u0631\u0633\u0629 \u0627\u0644\u0645\u062F\u064A\u0646\u0629", "civic", 49, 37, 11, 7, {
      color: "#2c3f6b",
      icon: "\u{1F3EB}",
      openFrom: 7 * 60,
      openTo: 15 * 60,
      jobs: [
        { id: "teacher", title: "\u0645\u062F\u0631\u0651\u0633\u0629", wage: 65, slots: 1, taken: [] },
        { id: "assistant", title: "\u0645\u0633\u0627\u0639\u062F \u0645\u062F\u0631\u0651\u0633", wage: 40, slots: 1, taken: [] }
      ]
    })
  ];
}
function buildMarket() {
  return [
    { id: "food", nameAr: "\u0637\u0639\u0627\u0645", icon: "\u{1F35E}", basePrice: 12, price: 12, stock: 140, demand: 1.6, elasticity: 0.8, essential: true },
    { id: "energy", nameAr: "\u0645\u0634\u0631\u0648\u0628 \u0637\u0627\u0642\u0629", icon: "\u26A1", basePrice: 18, price: 18, stock: 70, demand: 1.1, elasticity: 1.2, essential: false },
    { id: "medicine", nameAr: "\u062F\u0648\u0627", icon: "\u{1F48A}", basePrice: 40, price: 40, stock: 45, demand: 0.8, elasticity: 1.4, essential: true },
    { id: "clothes", nameAr: "\u0647\u062F\u0648\u0645", icon: "\u{1F455}", basePrice: 60, price: 60, stock: 30, demand: 0.6, elasticity: 1.6, essential: false },
    { id: "tools", nameAr: "\u0639\u062F\u0629 \u0634\u063A\u0644", icon: "\u{1F9F0}", basePrice: 35, price: 35, stock: 40, demand: 0.7, elasticity: 1.1, essential: false },
    { id: "gift", nameAr: "\u0647\u062F\u064A\u0629 \u0631\u0648\u0645\u0627\u0646\u0633\u064A\u0629", icon: "\u{1F381}", basePrice: 45, price: 45, stock: 25, demand: 0.5, elasticity: 1.8, essential: false }
  ];
}
var T = (obedience, ambition, empathy, greed, pride, riskTolerance, romanceDrive, honesty) => ({ obedience, ambition, empathy, greed, pride, riskTolerance, romanceDrive, honesty });
var SEED_ORDER = ["c1", "c7", "c2", "c8", "c3", "c9", "c4", "c10", "c5", "c11", "c6", "c12"];
var SEEDS = {
  c1: {
    id: "c1",
    name: "\u0637\u0627\u0631\u0642",
    gender: "M",
    age: 29,
    role: "\u0645\u0647\u0646\u062F\u0633 \u0648\u0628\u0646\u0651\u0627\u0621",
    bio: "\u0645\u0647\u0646\u062F\u0633 \u0637\u0645\u0648\u062D\u060C \u0628\u064A\u062D\u0628 \u064A\u0628\u0646\u064A \u0648\u0628\u064A\u0632\u0639\u0644 \u0644\u0645\u0627 \u0627\u0644\u0634\u063A\u0644 \u064A\u0648\u0642\u0641. \u0645\u0624\u0645\u0646 \u0625\u0646 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0647\u062A\u0642\u0648\u0645 \u0639\u0644\u0649 \u0623\u0643\u062A\u0627\u0641 \u0627\u0644\u0644\u064A \u0628\u064A\u0634\u062A\u063A\u0644\u0648\u0627\u060C \u0648\u0639\u0646\u062F\u0647 \u062F\u0641\u062A\u0631 \u0641\u064A\u0647 \u0631\u0633\u0648\u0645\u0627\u062A \u0644\u0645\u0634\u0627\u0631\u064A\u0639 \u0645\u0634 \u062E\u0644\u0635\u062A.",
    color: "#4ea8de",
    traits: T(0.35, 0.85, 0.4, 0.3, 0.7, 0.45, 0.4, 0.7),
    cash: 180,
    savings: 240,
    debt: 120,
    credit: 690,
    home: "apt1",
    job: ["workshop", "engineer"],
    wage: 95,
    trust: 58,
    thought: "\u0627\u0644\u0648\u0631\u0634\u0629 \u0645\u062D\u062A\u0627\u062C\u0629 \u062E\u0637\u0629 \u062C\u062F\u064A\u062F\u0629 \u0642\u0628\u0644 \u0645\u0627 \u0627\u0644\u0645\u0648\u0633\u0645 \u064A\u0628\u062F\u0623.",
    sprite: 1,
    goal: "\u064A\u0628\u0646\u064A \u0648\u0631\u0634\u0629 \u062E\u0627\u0635\u0629 \u0628\u064A\u0647 \u0648\u064A\u0634\u063A\u0651\u0644 \u0641\u064A\u0647\u0627 \u0646\u0627\u0633",
    routine: { wake: 6 * 60, sleep: 23 * 60 },
    memories: [
      "\u0623\u0648\u0644 \u0645\u0634\u0631\u0648\u0639 \u0628\u0646\u064A\u062A\u0647 \u0643\u0627\u0646 \u0633\u0648\u0631 \u0627\u0644\u0645\u062F\u0631\u0633\u0629\u060C \u0648\u0644\u0633\u0647 \u0641\u0627\u0643\u0631 \u0641\u0631\u062D\u0629 \u0627\u0644\u0646\u0627\u0633.",
      "\u0627\u0644\u0628\u0646\u0643 \u0631\u0641\u0636 \u064A\u0645\u0648\u0651\u0644\u0651\u064A \u0645\u0631\u0629\u060C \u0648\u0645\u0646 \u064A\u0648\u0645\u0647\u0627 \u0628\u0642\u064A\u062A \u0623\u062D\u0648\u0634 \u0643\u0644 \u0642\u0631\u0634.",
      "\u0627\u0634\u062A\u063A\u0644\u062A \u0645\u0639 \u0643\u0631\u064A\u0645 \u0645\u0631\u0629 \u0641\u064A \u0635\u0641\u0642\u0629 \u0639\u062F\u0651\u0629\u060C \u0648\u062D\u0633\u0651\u064A\u062A \u0625\u0646\u0647 \u0628\u064A\u0627\u062E\u062F \u0623\u0643\u062A\u0631 \u0645\u0646 \u0646\u0635\u064A\u0628\u0647."
    ]
  },
  c7: {
    id: "c7",
    name: "\u0644\u064A\u0644\u0649",
    gender: "F",
    age: 31,
    role: "\u0637\u0628\u064A\u0628\u0629",
    bio: "\u0637\u0628\u064A\u0628\u0629 \u0627\u0644\u0639\u064A\u0627\u062F\u0629. \u0628\u062A\u0639\u0627\u0644\u062C \u0623\u064A \u062D\u062F \u0628\u063A\u0636 \u0627\u0644\u0646\u0638\u0631 \u0639\u0646 \u0641\u0644\u0648\u0633\u0647\u060C \u0648\u0628\u062A\u0635\u062F\u0639 \u0645\u0646 \u0642\u0631\u0627\u0631\u0627\u062A \u0627\u0644\u062D\u0627\u0643\u0645 \u0627\u0644\u0644\u064A \u0628\u062A\u0636\u0631 \u0627\u0644\u0646\u0627\u0633. \u0639\u0646\u062F\u0647\u0627 \u0642\u0627\u0639\u062F\u0629: \u0645\u062D\u062F\u0634 \u064A\u062E\u0631\u062C \u0645\u0646 \u0627\u0644\u0639\u064A\u0627\u062F\u0629 \u0645\u0646 \u063A\u064A\u0631 \u062F\u0648\u0627.",
    color: "#a06cd5",
    traits: T(0.5, 0.6, 0.9, 0.1, 0.6, 0.35, 0.5, 0.85),
    cash: 210,
    savings: 520,
    debt: 80,
    credit: 730,
    home: "apt1",
    job: ["clinic", "doctor"],
    wage: 90,
    trust: 55,
    thought: "\u0641\u064A\u0647 \u062D\u0627\u0644\u0627\u062A \u0625\u062C\u0647\u0627\u062F \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629\u060C \u0648\u0627\u0644\u0633\u0628\u0628 \u0627\u0644\u0641\u0644\u0648\u0633 \u0645\u0634 \u0627\u0644\u0645\u0631\u0636.",
    sprite: 7,
    goal: "\u062A\u0641\u062A\u062D \u0639\u064A\u0627\u062F\u0629 \u0645\u0633\u062A\u0642\u0644\u0629 \u0648\u062A\u062E\u0644\u064A \u0627\u0644\u0639\u0644\u0627\u062C \u0645\u062A\u0627\u062D \u0644\u0644\u0643\u0644",
    routine: { wake: 6 * 60 + 30, sleep: 23 * 60 + 30 },
    memories: [
      "\u0645\u0631\u0629 \u0639\u0627\u0644\u062C\u062A \u0632\u064A\u0627\u062F \u0628\u0628\u0644\u0627\u0634 \u0644\u0645\u0627 \u0643\u0627\u0646 \u062A\u0639\u0628\u0627\u0646\u060C \u0648\u0644\u0633\u0647 \u0628\u064A\u0634\u0643\u0631\u0646\u064A.",
      "\u062D\u0644\u0645\u062A \u0625\u0646\u064A \u0623\u0641\u062A\u062D \u0639\u064A\u0627\u062F\u0629 \u0635\u063A\u064A\u0631\u0629 \u0641\u064A\u0647\u0627 \u0633\u0631\u064A\u0631\u064A\u0646 \u0648\u0645\u062E\u062A\u0628\u0631.",
      "\u0634\u0641\u062A \u0648\u0627\u062D\u062F \u0628\u064A\u0633\u0631\u0642 \u062F\u0648\u0627 \u0645\u0646 \u0627\u0644\u0633\u0648\u0642 \u0648\u0642\u0644\u0628\u064A \u0648\u062C\u0639\u0646\u064A."
    ]
  },
  c2: {
    id: "c2",
    name: "\u0643\u0631\u064A\u0645",
    gender: "M",
    age: 34,
    role: "\u062A\u0627\u062C\u0631 \u0648\u0633\u0645\u0633\u0627\u0631",
    bio: '\u062A\u0627\u062C\u0631 \u0634\u0627\u0637\u0631\u060C \u0639\u0646\u062F\u0647 \u0628\u0633\u0637\u0629 \u0641\u064A \u0627\u0644\u0633\u0648\u0642 \u0627\u0644\u0645\u0631\u0643\u0632\u064A. \u0628\u064A\u0639\u0631\u0641 \u064A\u0641\u0627\u0648\u0636 \u0639\u0644\u0649 \u0643\u0644 \u0642\u0631\u0634\u060C \u0648\u0628\u064A\u0642\u0648\u0644 \u0625\u0646\u0647 "\u0628\u064A\u0633\u0627\u0639\u062F \u0627\u0644\u0646\u0627\u0633 \u064A\u0644\u0627\u0642\u0648\u0627 \u0627\u0644\u0644\u064A \u0645\u062D\u062A\u0627\u062C\u064A\u0646\u0647" \u2014 \u0628\u0633 \u0628\u0641\u0627\u064A\u062F\u0629.',
    color: "#f4a261",
    traits: T(0.25, 0.8, 0.3, 0.9, 0.65, 0.6, 0.5, 0.3),
    cash: 320,
    savings: 410,
    debt: 60,
    credit: 720,
    home: "apt2",
    job: ["stallA", null],
    wage: 60,
    trust: 40,
    thought: "\u0627\u0644\u0633\u0639\u0631 \u0641\u064A \u0627\u0644\u0633\u0648\u0642 \u0645\u062A\u0644\u062E\u0628\u0637\u060C \u062F\u0647 \u0648\u0642\u062A \u0627\u0644\u0634\u0631\u0627\u0621.",
    sprite: 2,
    goal: "\u064A\u0628\u0642\u0649 \u0623\u0643\u0628\u0631 \u062A\u0627\u062C\u0631 \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0648\u064A\u0641\u062A\u062D \u0641\u0631\u0648\u0639",
    routine: { wake: 7 * 60, sleep: 24 * 60 },
    memories: [
      "\u0623\u0648\u0644 \u0628\u0633\u0637\u0629 \u0641\u062A\u062D\u062A\u0647\u0627 \u0643\u0627\u0646\u062A \u0639\u0631\u0628\u064A\u0629 \u0641\u0627\u0643\u0647\u0629\u060C \u0645\u0646 12 \u0633\u0646\u0629.",
      "\u062E\u062F\u062A \u063A\u0631\u0627\u0645\u0629 \u0645\u0631\u0629 \u0644\u0623\u0646\u064A \u0628\u0639\u062A \u0628\u0636\u0627\u0639\u0629 \u0645\u0646\u062A\u0647\u064A\u0629\u060C \u0648\u0644\u0633\u0647 \u0641\u0627\u0643\u0631 \u0625\u062D\u0631\u0627\u062C\u0647\u0627.",
      "\u0637\u0627\u0631\u0642 \u0634\u0643\u0651 \u0641\u064A\u0651 \u0641\u064A \u0635\u0641\u0642\u0629\u060C \u0648\u0623\u0646\u0627 \u0645\u0634 \u0646\u0627\u0633\u064A \u062F\u0647."
    ]
  },
  c8: {
    id: "c8",
    name: "\u0633\u0627\u0631\u0629",
    gender: "F",
    age: 26,
    role: "\u0645\u0635\u0645\u0645\u0629 \u0648\u062A\u0627\u062C\u0631\u0629",
    bio: "\u0645\u0635\u0645\u0645\u0629 \u0648\u0639\u0646\u062F\u0647\u0627 \u0628\u0633\u0637\u0629 \u0647\u062F\u0648\u0645. \u0628\u062A\u062D\u0628 \u0627\u0644\u0641\u062E\u0627\u0645\u0629 \u0648\u0627\u0644\u0638\u0647\u0648\u0631\u060C \u0648\u0628\u062A\u0642\u064A\u0651\u0645 \u0627\u0644\u0646\u0627\u0633 \u0628\u0645\u0633\u062A\u0648\u0649 \u0630\u0648\u0642\u0647\u0645. \u0628\u062A\u0635\u0645\u0645 \u0647\u062F\u0648\u0645 \u0628\u0625\u064A\u062F\u0647\u0627 \u0648\u0628\u062A\u0628\u064A\u0639\u0647\u0627 \u0628\u0636\u0639\u0641 \u0633\u0639\u0631 \u0627\u0644\u062A\u0643\u0644\u0641\u0629.",
    color: "#ff70a6",
    traits: T(0.3, 0.7, 0.4, 0.6, 0.9, 0.5, 0.6, 0.5),
    cash: 290,
    savings: 380,
    debt: 140,
    credit: 660,
    home: "villa2",
    job: ["stallB", null],
    wage: 58,
    trust: 38,
    thought: "\u0627\u0644\u0641\u064A\u0644\u0627 \u0645\u062D\u062A\u0627\u062C\u0629 \u062A\u062C\u062F\u064A\u062F\u060C \u0648\u0627\u0644\u0632\u0628\u0627\u064A\u0646 \u0645\u0634 \u0632\u064A \u0627\u0644\u0623\u0648\u0644.",
    sprite: 8,
    goal: "\u062A\u0641\u062A\u062D \u0628\u064A\u062A \u0623\u0632\u064A\u0627\u0621 \u0628\u0627\u0633\u0645\u0647\u0627",
    routine: { wake: 8 * 60, sleep: 1 * 60 },
    memories: [
      "\u0623\u0648\u0644 \u0641\u0633\u062A\u0627\u0646 \u0635\u0645\u0645\u062A\u0647 \u0644\u0628\u0633\u062A\u0647 \u0648\u0627\u062D\u062F\u0629 \u0645\u0646 \u0623\u0643\u0628\u0631 \u0633\u064A\u062F\u0627\u062A \u0627\u0644\u0645\u062F\u064A\u0646\u0629.",
      "\u0627\u062A\u0643\u0633\u0641\u062A \u0645\u0631\u0629 \u0644\u0623\u0646\u064A \u0645\u0634 \u0644\u0627\u0642\u064A\u0629 \u0623\u062C\u0631\u0629 \u0627\u0644\u0641\u064A\u0644\u0627 \u0641\u064A \u0645\u064A\u0639\u0627\u062F\u0647\u0627.",
      "\u0627\u0644\u0646\u0627\u0633 \u0628\u062A\u0642\u0648\u0644 \u0639\u0644\u064A\u0651\u0627 \u0645\u062A\u0643\u0628\u0631\u0629\u060C \u0648\u0623\u0646\u0627 \u0628\u0633 \u0628\u062D\u0628 \u0627\u0644\u062D\u0627\u062C\u0629 \u0627\u0644\u062D\u0644\u0648\u0629."
    ]
  },
  c3: {
    id: "c3",
    name: "\u0639\u0645\u0631",
    gender: "M",
    age: 27,
    role: "\u062D\u0627\u0631\u0633 \u0648\u0645\u0646\u0641\u0651\u0630 \u0642\u0627\u0646\u0648\u0646",
    bio: "\u062D\u0627\u0631\u0633 \u0641\u064A \u0642\u0633\u0645 \u0627\u0644\u0623\u0645\u0646\u060C \u0645\u0624\u0645\u0646 \u0628\u0627\u0644\u0642\u0627\u0646\u0648\u0646 \u0648\u0628\u0627\u0644\u0646\u0638\u0627\u0645. \u0628\u064A\u0639\u062A\u0628\u0631 \u0623\u064A \u0645\u062E\u0627\u0644\u0641\u0629 \u0625\u0647\u0627\u0646\u0629 \u0634\u062E\u0635\u064A\u0629\u060C \u0648\u0628\u064A\u0633\u062C\u0651\u0644 \u0643\u0644 \u062D\u0627\u062C\u0629 \u0641\u064A \u0646\u0648\u062A\u0629 \u0635\u063A\u064A\u0631\u0629 \u0641\u064A \u062C\u064A\u0628\u0647.",
    color: "#577590",
    traits: T(0.95, 0.45, 0.5, 0.2, 0.5, 0.2, 0.35, 0.9),
    cash: 140,
    savings: 300,
    debt: 0,
    credit: 760,
    home: "apt2",
    job: ["security", "guard"],
    wage: 70,
    trust: 82,
    thought: "\u0627\u0644\u0641\u0648\u0636\u0649 \u0628\u062A\u0628\u062F\u0623 \u0628\u0645\u062E\u0627\u0644\u0641\u0629 \u0635\u063A\u064A\u0631\u0629 \u0645\u062D\u062F\u0634 \u0648\u0642\u0651\u0641\u0647\u0627.",
    sprite: 3,
    goal: "\u064A\u0628\u0642\u0649 \u0642\u0627\u0626\u062F \u0627\u0644\u0623\u0645\u0646 \u0648\u064A\u062E\u0644\u0651\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0623\u0647\u062F\u0649",
    routine: { wake: 5 * 60, sleep: 22 * 60 },
    memories: [
      "\u0623\u0648\u0644 \u064A\u0648\u0645 \u0634\u063A\u0644\u060C \u0645\u0633\u0643\u062A \u0648\u0627\u062D\u062F \u0628\u064A\u0628\u064A\u0639 \u062F\u0648\u0627 \u0645\u063A\u0634\u0648\u0634.",
      "\u0623\u0628\u0648\u064A\u0627 \u0643\u0627\u0646 \u0639\u0633\u0643\u0631\u064A\u060C \u0648\u0639\u0644\u0651\u0645\u0646\u064A \u0625\u0646 \u0627\u0644\u0646\u0638\u0627\u0645 \u0631\u062D\u0645\u0629.",
      "\u062D\u0633\u0651\u064A\u062A \u0628\u0627\u0644\u0639\u062C\u0632 \u0644\u0645\u0627 \u062D\u0635\u0644\u062A \u0633\u0631\u0642\u0629 \u0648\u0645\u0627 \u0644\u0642\u064A\u062A\u0634 \u0627\u0644\u062F\u0644\u064A\u0644."
    ]
  },
  c9: {
    id: "c9",
    name: "\u0646\u0648\u0631",
    gender: "F",
    age: 30,
    role: "\u0645\u062F\u0631\u0651\u0633\u0629 \u0648\u0648\u0633\u064A\u0637\u0629",
    bio: "\u0645\u062F\u0631\u0651\u0633\u0629 \u0641\u064A \u0645\u062F\u0631\u0633\u0629 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0648\u0648\u0633\u064A\u0637\u0629 \u0627\u062C\u062A\u0645\u0627\u0639\u064A\u0629. \u0628\u062A\u0639\u0631\u0641 \u062A\u0647\u062F\u0651\u064A \u0623\u064A \u062E\u0646\u0627\u0642\u0629\u060C \u0648\u0628\u062A\u0646\u0642\u0644 \u0627\u0644\u0643\u0644\u0627\u0645 \u0628\u064A\u0646 \u0627\u0644\u0646\u0627\u0633 \u0628\u062D\u0643\u0645\u0629. \u0628\u062A\u0633\u0645\u0639 \u0623\u0643\u062A\u0631 \u0645\u0627 \u0628\u062A\u062A\u0643\u0644\u0645.",
    color: "#ffd166",
    traits: T(0.55, 0.5, 0.95, 0.1, 0.45, 0.3, 0.55, 0.8),
    cash: 130,
    savings: 220,
    debt: 40,
    credit: 700,
    home: "apt3",
    job: ["school", "teacher"],
    wage: 65,
    trust: 68,
    thought: "\u0627\u0644\u0646\u0627\u0633 \u0645\u062A\u0648\u062A\u0631\u0629\u060C \u0645\u062D\u062A\u0627\u062C\u064A\u0646 \u062D\u062F \u064A\u0633\u0645\u0639\u0647\u0645.",
    sprite: 9,
    goal: "\u062A\u0635\u0644\u062D \u0628\u064A\u0646 \u0627\u0644\u0646\u0627\u0633 \u0648\u062A\u0648\u0642\u0651\u0641 \u0627\u0644\u0625\u0636\u0631\u0627\u0628\u0627\u062A \u0628\u0627\u0644\u0643\u0644\u0627\u0645",
    routine: { wake: 6 * 60, sleep: 22 * 60 + 30 },
    memories: [
      "\u0648\u0642\u0641\u062A \u062E\u0646\u0627\u0642\u0629 \u0628\u064A\u0646 \u0643\u0631\u064A\u0645 \u0648\u0622\u062F\u0645 \u0642\u0628\u0644 \u0645\u0627 \u062A\u0648\u0635\u0644 \u0644\u062E\u0646\u0627\u0642 \u0628\u0627\u0644\u0627\u064A\u062F.",
      "\u0623\u0648\u0644 \u0641\u0635\u0644 \u062F\u0631\u0651\u0633\u062A\u0647 \u0643\u0627\u0646 \u0641\u064A\u0647 9 \u0639\u064A\u0627\u0644\u060C \u0648\u0644\u0633\u0647 \u0641\u0627\u0643\u0631\u0629 \u0623\u0633\u0627\u0645\u064A\u0647\u0645.",
      "\u0627\u0644\u0648\u0627\u0644\u062F\u0629 \u0643\u0627\u0646\u062A \u0645\u062F\u0631\u0651\u0633\u0629 \u0628\u0631\u0636\u0647\u060C \u0648\u0623\u0646\u0627 \u0645\u0627\u0634\u064A\u0629 \u0639\u0644\u0649 \u062E\u0637\u0627\u0647\u0627."
    ]
  },
  c4: {
    id: "c4",
    name: "\u0632\u064A\u0627\u062F",
    gender: "M",
    age: 24,
    role: "\u062E\u0628\u0651\u0627\u0632 \u0648\u0639\u0627\u0645\u0644",
    bio: "\u062E\u0628\u0651\u0627\u0632 \u0637\u064A\u0651\u0628 \u0627\u0644\u0642\u0644\u0628\u060C \u0628\u064A\u0635\u062D\u0649 \u0642\u0628\u0644 \u0627\u0644\u0641\u062C\u0631 \u0639\u0634\u0627\u0646 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u062A\u0644\u0627\u0642\u064A \u0639\u064A\u0634. \u0628\u064A\u062D\u0628 \u064A\u0633\u0627\u0639\u062F \u0628\u0633 \u0628\u064A\u062A\u0643\u0633\u0641 \u064A\u0637\u0644\u0628.",
    color: "#e9c46a",
    traits: T(0.6, 0.4, 0.85, 0.15, 0.4, 0.3, 0.45, 0.8),
    cash: 45,
    savings: 60,
    debt: 200,
    credit: 590,
    home: "studio1",
    job: ["bakery", "baker"],
    wage: 55,
    trust: 66,
    thought: "\u0627\u0644\u0641\u0631\u0646 \u0645\u062D\u062A\u0627\u062C \u062F\u0642\u064A\u0642\u060C \u0648\u0645\u0631\u062A\u0628\u064A \u0628\u064A\u062E\u0644\u0635 \u0642\u0628\u0644 \u0646\u0635 \u0627\u0644\u0634\u0647\u0631.",
    sprite: 4,
    goal: "\u064A\u0641\u062A\u062D \u0645\u062E\u0628\u0632 \u0635\u063A\u064A\u0631 \u0628\u0627\u0633\u0645\u0647",
    routine: { wake: 4 * 60, sleep: 21 * 60 },
    memories: ["\u0623\u0648\u0644 \u0639\u064A\u0634 \u062E\u0628\u0632\u062A\u0647 \u0643\u0627\u0646 \u0645\u062D\u0631\u0648\u0642\u060C \u0648\u0623\u0647\u0644\u064A \u0623\u0643\u0644\u0648\u0647 \u0639\u0634\u0627\u0646 \u0645\u0627 \u064A\u0632\u0639\u0644\u0648\u0646\u064A\u0634.", "\u0623\u062E\u062F\u062A \u0642\u0631\u0636 \u0648\u0645\u0634 \u0639\u0627\u0631\u0641 \u0623\u0633\u062F\u062F\u0647."]
  },
  c10: {
    id: "c10",
    name: "\u0645\u0631\u064A\u0645",
    gender: "F",
    age: 28,
    role: "\u0645\u0632\u0627\u0631\u0639\u0629 \u0648\u0645\u0646\u062A\u062C\u0629",
    bio: "\u0645\u0632\u0627\u0631\u0639\u0629 \u0639\u0646\u064A\u062F\u0629 \u0648\u0645\u0633\u062A\u0642\u0644\u0629. \u0628\u062A\u0646\u062A\u062C \u0623\u063A\u0644\u0628 \u0623\u0643\u0644 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0648\u0645\u0634 \u0628\u062A\u062D\u0628 \u062D\u062F \u064A\u062A\u062D\u0643\u0645 \u0641\u064A \u0623\u0631\u0636\u0647\u0627.",
    color: "#80ed99",
    traits: T(0.4, 0.6, 0.7, 0.2, 0.75, 0.5, 0.4, 0.85),
    cash: 95,
    savings: 150,
    debt: 110,
    credit: 640,
    home: "studio3",
    job: ["farm", "farmer"],
    wage: 50,
    trust: 47,
    thought: "\u0627\u0644\u0645\u0632\u0631\u0639\u0629 \u0645\u062D\u062A\u0627\u062C\u0629 \u0645\u064A\u0629 \u0648\u0633\u0645\u0627\u062F\u060C \u0648\u0627\u0644\u0628\u0644\u062F\u064A\u0629 \u0645\u0634 \u0628\u062A\u0633\u0627\u0639\u062F.",
    sprite: 10,
    goal: "\u062A\u0648\u0633\u0651\u0639 \u0627\u0644\u0645\u0632\u0631\u0639\u0629 \u0648\u062A\u0633\u062A\u0642\u0644 \u0639\u0646 \u0627\u0644\u0628\u0644\u062F\u064A\u0629",
    routine: { wake: 5 * 60, sleep: 20 * 60 },
    memories: ["\u0632\u0631\u0639\u062A \u0623\u0648\u0644 \u0637\u0645\u0627\u0637\u0645 \u0648\u0623\u0646\u0627 \u0639\u0646\u062F\u064A 12 \u0633\u0646\u0629.", "\u0645\u0648\u0633\u0645 \u0643\u0627\u0645\u0644 \u0636\u0627\u0639 \u0628\u0633\u0628\u0628 \u0627\u0644\u0645\u064A\u0629."]
  },
  c5: {
    id: "c5",
    name: "\u0622\u062F\u0645",
    gender: "M",
    age: 22,
    role: "\u0641\u0631\u064A\u0644\u0627\u0646\u0633\u0631 \u0648\u0645\u062E\u0627\u0637\u0650\u0631",
    bio: "\u0641\u0631\u064A\u0644\u0627\u0646\u0633\u0631 \u0628\u064A\u0634\u062A\u063A\u0644 \u0628\u0627\u0644\u0645\u0632\u0627\u062C. \u0628\u064A\u0643\u0631\u0647 \u0627\u0644\u0623\u0648\u0627\u0645\u0631\u060C \u0628\u064A\u062D\u0628 \u0627\u0644\u0645\u062E\u0627\u0637\u0631\u0629\u060C \u0648\u062C\u064A\u0628\u0647 \u0641\u0627\u0636\u064A \u0623\u063A\u0644\u0628 \u0627\u0644\u0648\u0642\u062A.",
    color: "#ef476f",
    traits: T(0.1, 0.6, 0.45, 0.35, 0.8, 0.95, 0.55, 0.45),
    cash: 25,
    savings: 0,
    debt: 260,
    credit: 520,
    home: "studio2",
    job: null,
    wage: 0,
    trust: 24,
    thought: "\u0645\u0634 \u0647\u0634\u062A\u063A\u0644 \u0639\u0646\u062F \u062D\u062F \u0628\u0628\u0644\u0627\u0634\u060C \u0644\u0648 \u0641\u064A\u0647 \u0641\u0631\u0635\u0629 \u0647\u062C\u064A\u0628\u0647\u0627 \u0628\u0646\u0641\u0633\u064A.",
    sprite: 5,
    goal: "\u064A\u0637\u0644\u0639 \u0645\u0646 \u0627\u0644\u0641\u0642\u0631 \u0628\u0623\u064A \u0637\u0631\u064A\u0642\u0629\u060C \u0648\u0644\u0648 \u0639\u0644\u0649 \u062D\u0633\u0627\u0628\u0647",
    routine: { wake: 10 * 60, sleep: 2 * 60 },
    memories: ["\u0627\u0644\u0628\u0646\u0643 \u0631\u0641\u0636 \u0642\u0631\u0636\u064A \u062A\u0627\u0646\u064A \u0645\u0631\u0629.", "\u0634\u063A\u0644\u062A \u0634\u0647\u0631 \u0643\u0627\u0645\u0644 \u0639\u0646\u062F \u0633\u0627\u0645\u064A \u0648\u0645\u0627 \u0642\u0628\u0636\u062A\u0634."]
  },
  c11: {
    id: "c11",
    name: "\u0647\u0628\u0629",
    gender: "F",
    age: 25,
    role: "\u0635\u062D\u0641\u064A\u0629 \u0648\u0646\u0627\u0634\u0637\u0629",
    bio: "\u0635\u062D\u0641\u064A\u0629 \u0628\u062A\u062A\u0627\u0628\u0639 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0643\u0628\u0631\u0649 \u0648\u0628\u062A\u0633\u062C\u0651\u0644 \u0643\u0644 \u0648\u0639\u062F \u0648\u0643\u0644 \u062A\u0646\u0627\u0642\u0636. \u0628\u062A\u062D\u0628 \u062A\u0641\u0636\u062D \u0627\u0644\u0644\u064A \u0628\u064A\u0633\u062A\u063A\u0644 \u0627\u0644\u0646\u0627\u0633.",
    color: "#ff9f1c",
    traits: T(0.15, 0.7, 0.75, 0.25, 0.85, 0.7, 0.45, 0.6),
    cash: 70,
    savings: 40,
    debt: 150,
    credit: 610,
    home: "studio2",
    job: null,
    wage: 0,
    trust: 20,
    thought: "\u0627\u0644\u0625\u0639\u0644\u0627\u0646 \u0627\u0644\u0623\u062E\u064A\u0631 \u0641\u064A\u0647 \u0648\u0639\u062F \u0645\u0634 \u0647\u064A\u062A\u0646\u0641\u0651\u0630\u060C \u0644\u0627\u0632\u0645 \u0623\u0648\u062B\u0651\u0642\u0647.",
    sprite: 11,
    goal: "\u062A\u0643\u062A\u0628 \u0627\u0644\u062D\u0642\u064A\u0642\u0629 \u0639\u0646 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0648\u0644\u0648 \u063A\u0636\u0628\u062A \u0627\u0644\u062D\u0627\u0643\u0645",
    routine: { wake: 9 * 60, sleep: 1 * 60 },
    memories: ["\u0646\u0634\u0631\u062A \u062E\u0628\u0631 \u0639\u0646 \u0641\u0633\u0627\u062F \u0641\u064A \u0627\u0644\u0628\u0644\u062F\u064A\u0629\u060C \u0648\u0645\u062D\u062F\u0634 \u0631\u062F.", "\u0627\u0644\u0646\u0627\u0633 \u0628\u062A\u062D\u0643\u064A \u0644\u064A \u0623\u0633\u0631\u0627\u0631\u0647\u0645 \u0639\u0634\u0627\u0646 \u0623\u0648\u0635\u0644 \u0635\u0648\u062A\u0647\u0645."]
  },
  c6: {
    id: "c6",
    name: "\u0633\u0627\u0645\u064A",
    gender: "M",
    age: 38,
    role: "\u0645\u062D\u0644\u0644 \u0645\u0627\u0644\u064A",
    bio: "\u0645\u062D\u0644\u0644 \u0641\u064A \u0627\u0644\u0628\u0646\u0643\u060C \u0628\u064A\u062D\u0628 \u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0648\u0627\u0644\u0642\u0631\u0648\u0636 \u0627\u0644\u0645\u0646\u0638\u0651\u0645\u0629. \u0628\u064A\u0645\u0634\u064A \u0639\u0644\u0649 \u062E\u0637\u0629 \u0648\u0628\u064A\u062D\u062A\u0642\u0631 \u0627\u0644\u0639\u0634\u0648\u0627\u0626\u064A\u0629.",
    color: "#06d6a0",
    traits: T(0.7, 0.5, 0.35, 0.55, 0.45, 0.15, 0.3, 0.75),
    cash: 260,
    savings: 900,
    debt: 0,
    credit: 800,
    home: "apt3",
    job: ["bank", "analyst"],
    wage: 85,
    trust: 72,
    thought: "\u0646\u0633\u0628\u0629 \u0627\u0644\u062A\u0639\u062B\u0631 \u0641\u064A \u0627\u0644\u0642\u0631\u0648\u0636 \u0628\u062A\u0632\u064A\u062F\u060C \u0644\u0627\u0632\u0645 \u062A\u0634\u062F\u064A\u062F \u0627\u0644\u0634\u0631\u0648\u0637.",
    sprite: 6,
    goal: "\u064A\u0628\u0646\u064A \u0623\u0643\u0628\u0631 \u0628\u0646\u0643 \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629",
    routine: { wake: 7 * 60, sleep: 22 * 60 },
    memories: ["\u0623\u0648\u0644 \u0642\u0631\u0636 \u0631\u0641\u0636\u062A\u0647 \u0643\u0627\u0646 \u0644\u0622\u062F\u0645\u060C \u0648\u062F\u0647 \u062E\u0644\u0642 \u0645\u0634\u0643\u0644\u0629.", "\u0623\u0646\u0627 \u0627\u0644\u0644\u064A \u062D\u0637\u0651\u064A\u062A \u062C\u062F\u0648\u0644 \u0627\u0644\u0641\u0648\u0627\u0626\u062F \u0627\u0644\u062D\u0627\u0644\u064A."]
  },
  c12: {
    id: "c12",
    name: "\u0631\u064A\u0645",
    gender: "F",
    age: 33,
    role: "\u0645\u0633\u062A\u062B\u0645\u0631\u0629 \u0648\u0645\u062F\u064A\u0631\u0629",
    bio: "\u0645\u0633\u062A\u062B\u0645\u0631\u0629 \u0648\u0639\u0646\u062F\u0647\u0627 \u0628\u0633\u0637\u0629 \u0641\u064A \u0627\u0644\u0633\u0648\u0642. \u0637\u0645\u0648\u062D\u0647\u0627 \u0625\u0646\u0647\u0627 \u062A\u0645\u0633\u0643 \u0627\u0642\u062A\u0635\u0627\u062F \u0627\u0644\u0645\u062F\u064A\u0646\u0629\u060C \u0648\u0645\u0634 \u0628\u062A\u062E\u0627\u0641 \u062A\u062E\u0627\u0637\u0631.",
    color: "#ff6b6b",
    traits: T(0.3, 0.95, 0.4, 0.75, 0.85, 0.65, 0.5, 0.55),
    cash: 380,
    savings: 1200,
    debt: 0,
    credit: 780,
    home: "villa1",
    job: ["stallC", null],
    wage: 62,
    trust: 45,
    thought: "\u0645\u064A\u0646 \u0627\u0644\u0644\u064A \u0647\u064A\u0642\u0631\u0636 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0644\u0645\u0627 \u0627\u0644\u0628\u0646\u0643 \u064A\u062A\u0634\u062F\u0651\u062F\u061F",
    sprite: 12,
    goal: "\u062A\u0633\u064A\u0637\u0631 \u0639\u0644\u0649 \u0627\u0642\u062A\u0635\u0627\u062F \u0627\u0644\u0645\u062F\u064A\u0646\u0629",
    routine: { wake: 7 * 60 + 30, sleep: 23 * 60 },
    memories: ["\u0623\u0648\u0644 \u0627\u0633\u062A\u062B\u0645\u0627\u0631 \u0644\u064A\u0651\u0627 \u0643\u0627\u0646 \u0641\u064A \u0628\u0633\u0637\u0629\u060C \u0648\u062F\u0628\u0651\u0644\u062A \u0631\u0623\u0633 \u0627\u0644\u0645\u0627\u0644 \u0641\u064A \u0634\u0647\u0631.", "\u0647\u0628\u0629 \u0643\u062A\u0628\u062A \u0639\u0646\u064A \u0643\u0644\u0627\u0645 \u0645\u0634 \u062D\u0644\u0648\u060C \u0648\u0623\u0646\u0627 \u0645\u0634 \u0646\u0627\u0633\u064A\u0629."]
  }
};
function pickSeeds(count) {
  const n = Math.max(MIN_CITIZENS, Math.min(MAX_CITIZENS, count));
  return SEED_ORDER.slice(0, n).map((id) => SEEDS[id]);
}
var EXTRA_M = ["\u064A\u0648\u0633\u0641", "\u062D\u0645\u0632\u0629", "\u0645\u0627\u0644\u0643", "\u0623\u0645\u064A\u0631", "\u062E\u0627\u0644\u062F", "\u0633\u064A\u0641", "\u0628\u0644\u0627\u0644", "\u0623\u0646\u0633", "\u0645\u0627\u0632\u0646", "\u0632\u064A\u0627\u062F", "\u062D\u0633\u0646", "\u0639\u0644\u064A", "\u0645\u0635\u0637\u0641\u0649", "\u0625\u0628\u0631\u0627\u0647\u064A\u0645"];
var EXTRA_F = ["\u0645\u0644\u0643", "\u062C\u0646\u0649", "\u0644\u064A\u0646\u0627", "\u062D\u0644\u0627", "\u0631\u0648\u0627\u0646", "\u0634\u0647\u062F", "\u062F\u064A\u0646\u0627", "\u0644\u0645\u0627\u0631", "\u064A\u0627\u0633\u0645\u064A\u0646", "\u0641\u0631\u064A\u062F\u0629", "\u0633\u0644\u0645\u0649", "\u0646\u0627\u062F\u064A\u0629", "\u0647\u0646\u062F", "\u0631\u0627\u0646\u064A\u0627"];
var EXTRA_ROLES = ["\u0639\u0627\u0645\u0644 \u064A\u0648\u0645\u064A\u0629", "\u0628\u0627\u0626\u0639", "\u0641\u0646\u064A", "\u0645\u0648\u0638\u0641", "\u062D\u0631\u0641\u064A", "\u0633\u0648\u0627\u0642", "\u0645\u0645\u0631\u0636", "\u0645\u0633\u0627\u0639\u062F \u0641\u0631\u0646", "\u0639\u0627\u0645\u0644 \u0628\u0646\u0627\u0621", "\u0628\u0627\u0626\u0639\u0629", "\u062E\u064A\u0627\u0637\u0629", "\u0645\u062F\u0631\u0651\u0633 \u0645\u0633\u0627\u0639\u062F"];
function extraSeed(i, rnd) {
  const gender = i % 2 === 0 ? "M" : "F";
  const pool = gender === "M" ? EXTRA_M : EXTRA_F;
  const name = pool[Math.floor(i / 2) % pool.length];
  const role = EXTRA_ROLES[i % EXTRA_ROLES.length];
  const t = (lo, hi) => Math.round((lo + rnd() * (hi - lo)) * 100) / 100;
  const homes = ["studio1", "studio2", "studio3", "apt1", "apt2", "apt3", "villa1", "villa2"];
  return {
    id: `x${i + 1}`,
    name,
    gender,
    age: 20 + Math.floor(rnd() * 22),
    role,
    bio: `${role} \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629\u060C \u0628\u064A\u062D\u0627\u0648\u0644 \u064A\u0639\u0645\u0644 \u0644\u0642\u0645\u0629 \u062D\u0644\u0627\u0644 \u0648\u064A\u062F\u0628\u0651\u0631 \u062D\u0627\u0644\u0647.`,
    color: gender === "M" ? "#6aa9ff" : "#ff9ec4",
    traits: {
      obedience: t(-0.6, 0.9),
      ambition: t(-0.3, 0.95),
      empathy: t(-0.4, 0.95),
      greed: t(-0.3, 0.9),
      pride: t(-0.4, 0.95),
      riskTolerance: t(-0.5, 0.95),
      romanceDrive: t(-0.2, 0.9),
      honesty: t(-0.3, 0.95)
    },
    cash: 20 + Math.floor(rnd() * 260),
    savings: Math.floor(rnd() * 400),
    debt: Math.floor(rnd() * 250),
    credit: 520 + Math.floor(rnd() * 260),
    home: homes[i % homes.length],
    job: null,
    wage: 0,
    trust: 20 + Math.floor(rnd() * 70),
    thought: "\u064A\u0648\u0645 \u062C\u062F\u064A\u062F\u060C \u0648\u0646\u0634\u0648\u0641 \u0627\u0644\u062F\u0646\u064A\u0627 \u0647\u062A\u062C\u0628 \u0625\u064A\u0647.",
    sprite: 30 + i % 20,
    goal: "\u064A\u0644\u0627\u0642\u064A \u0634\u063A\u0644 \u062B\u0627\u0628\u062A \u0648\u064A\u0628\u0646\u064A \u0628\u064A\u062A\u0647",
    routine: { wake: 5 * 60 + Math.floor(rnd() * 240), sleep: 21 * 60 + Math.floor(rnd() * 180) },
    memories: ["\u0648\u0635\u0644\u062A \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0648\u0623\u0646\u0627 \u0645\u0634 \u0645\u0639\u0627\u064A\u0627 \u062D\u0627\u062C\u0629.", "\u0628\u0634\u062A\u063A\u0644 \u0623\u064A \u0634\u063A\u0644 \u064A\u0642\u0627\u0628\u0644\u0646\u064A \u0639\u0634\u0627\u0646 \u0623\u0639\u064A\u0634."]
  };
}
function buildCitizens(count = DEFAULT_CITIZENS) {
  const rnd = mulberry32(20270101);
  const seeds = pickSeeds(count);
  while (seeds.length < count) seeds.push(extraSeed(seeds.length - pickSeeds(count).length, rnd));
  const buildings = buildBuildings();
  const list = seeds.map((s) => ({
    id: s.id,
    name: s.name,
    gender: s.gender,
    age: s.age,
    role: s.role,
    bio: s.bio,
    avatarColor: s.color,
    spriteStyle: s.sprite,
    needs: {
      hunger: 20 + Math.floor(rnd() * 25),
      energy: 60 + Math.floor(rnd() * 30),
      health: 78 + Math.floor(rnd() * 18),
      hygiene: 60 + Math.floor(rnd() * 30),
      social: 45 + Math.floor(rnd() * 40),
      purpose: 50 + Math.floor(rnd() * 30),
      safety: 65 + Math.floor(rnd() * 25)
    },
    traits: s.traits,
    mood: 50 + Math.floor(rnd() * 25),
    trustInRuler: s.trust,
    cash: s.cash,
    bankSavings: s.savings,
    debt: s.debt,
    creditScore: s.credit,
    dailyWage: s.wage,
    rentAmount: 0,
    rentDueDay: 7,
    netWorth: 0,
    bankruptCount: 0,
    rentMissed: 0,
    jobBuildingId: s.job ? s.job[0] : null,
    jobId: s.job ? s.job[1] : null,
    homeBuildingId: s.home,
    factionId: null,
    currentZone: "\u0627\u0644\u062D\u064A \u0627\u0644\u0633\u0643\u0646\u064A",
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    state: "IDLE",
    currentThought: s.thought,
    lastDecisionReason: "\u0628\u062F\u0627\u064A\u0629 \u0627\u0644\u0645\u062D\u0627\u0643\u0627\u0629",
    partnerId: null,
    maritalStatus: "SINGLE",
    relationships: {},
    memory: s.memories.map((m, i) => ({
      id: `${s.id}-seed-${i}`,
      day: 0,
      timeMin: 8 * 60 + i,
      kind: "past",
      text: m,
      importance: 6
    })),
    inventory: { food: 1 + Math.floor(rnd() * 3) },
    path: [],
    pathIndex: 0,
    actionUntil: 0,
    actionData: {},
    jailedUntilDay: 0,
    unreadBroadcastDay: 0,
    lastOrderAction: null,
    lastOrderReply: "",
    todayWorked: false,
    strikes: 0,
    crimesCommitted: 0,
    goal: s.goal,
    routine: s.routine,
    cooldown: {},
    isChild: false,
    skill: 40 + Math.floor(rnd() * 35),
    inventions: [],
    aiModel: null,
    parents: [],
    children: [],
    bornDay: 0,
    allowance: 0
  }));
  for (const c of list) {
    const home = buildings.find((b) => b.id === c.homeBuildingId);
    if (home) {
      c.rentAmount = home.rent ?? 0;
      home.tenants = home.tenants || [];
      home.tenants.push(c.id);
      c.x = home.doorX + (rnd() - 0.5) * 2;
      c.y = home.doorY + (rnd() - 0.5) * 2;
    }
    c.targetX = c.x;
    c.targetY = c.y;
  }
  for (const c of list) {
    if (!c.jobBuildingId || !c.jobId) continue;
    const b = buildings.find((x) => x.id === c.jobBuildingId);
    const j = b?.jobs.find((x) => x.id === c.jobId);
    if (j && j.taken.length < j.slots) j.taken.push(c.id);
  }
  for (const a of list) {
    for (const other of list) {
      if (a.id === other.id) continue;
      const aff = Math.round((rnd() - 0.45) * 60);
      a.relationships[other.id] = {
        affinity: aff,
        trust: Math.round(aff * 0.7 + (rnd() - 0.5) * 30),
        romance: 0,
        rivalry: Math.max(0, Math.round(-aff * 0.6 + rnd() * 15))
      };
    }
  }
  for (const c of list) {
    if (c.jobBuildingId) continue;
    const b = buildings.find((x) => x.kind === "work" && x.jobs.some((j) => j.taken.length < j.slots));
    const slot = b?.jobs.find((j) => j.taken.length < j.slots);
    if (b && slot) {
      slot.taken.push(c.id);
      c.jobBuildingId = b.id;
      c.jobId = slot.id;
      c.dailyWage = slot.wage;
    }
  }
  const has = (id) => list.some((c) => c.id === id);
  if (has("c5") && has("c6")) {
    const a = list.find((c) => c.id === "c5");
    const b = list.find((c) => c.id === "c6");
    a.relationships["c6"].rivalry = 55;
    b.relationships["c5"].rivalry = 50;
  }
  if (has("c11") && has("c12")) {
    const a = list.find((c) => c.id === "c11");
    const b = list.find((c) => c.id === "c12");
    a.relationships["c12"].rivalry = 40;
    b.relationships["c11"].rivalry = 35;
  }
  for (const c of list) {
    if (c.traits.obedience > 0.8) c.factionId = "LOYALISTS";
    else if (c.traits.riskTolerance > 0.8) c.factionId = "REBELS";
    else if (c.traits.greed > 0.7) c.factionId = "SYNDICATE";
    else if (c.traits.empathy > 0.75) c.factionId = "GUILD";
  }
  for (const c of list) recomputeNetWorth(c);
  return list;
}
function recomputeNetWorth(c) {
  c.netWorth = Math.round(c.cash + c.bankSavings - c.debt);
}
function defaultRules() {
  return [
    { key: "policy.incomeTaxPct", kind: "POLICY", label: "\u0636\u0631\u064A\u0628\u0629 \u0627\u0644\u062F\u062E\u0644 %", value: 10, min: 0, max: 45, step: 1 },
    { key: "policy.salesTaxPct", kind: "POLICY", label: "\u0636\u0631\u064A\u0628\u0629 \u0627\u0644\u0628\u064A\u0639 %", value: 6, min: 0, max: 30, step: 1 },
    { key: "policy.minWage", kind: "POLICY", label: "\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u062F\u0646\u0649 \u0644\u0644\u0623\u062C\u0631", value: 45, min: 0, max: 150, step: 5 },
    { key: "policy.interestRateCap", kind: "POLICY", label: "\u0633\u0639\u0631 \u0627\u0644\u0641\u0627\u064A\u062F\u0629 \u0627\u0644\u064A\u0648\u0645\u064A %", value: 4, min: 0, max: 12, step: 1 },
    { key: "policy.enforcement", kind: "POLICY", label: "\u0635\u0631\u0627\u0645\u0629 \u0627\u0644\u0623\u0645\u0646", value: 60, min: 0, max: 100, step: 5 },
    { key: "behavior.workEthic", kind: "BEHAVIOR", label: "\u0642\u0648\u0629 \u062F\u0627\u0641\u0639 \u0627\u0644\u0634\u063A\u0644", value: 1, min: 0.3, max: 2, step: 0.1 },
    { key: "behavior.crimeTendency", kind: "BEHAVIOR", label: "\u0645\u064A\u0644 \u0627\u0644\u062C\u0631\u064A\u0645\u0629", value: 1, min: 0, max: 2, step: 0.1 },
    { key: "behavior.protestTendency", kind: "BEHAVIOR", label: "\u0645\u064A\u0644 \u0627\u0644\u0627\u062D\u062A\u062C\u0627\u062C", value: 1, min: 0, max: 2, step: 0.1 },
    { key: "behavior.socialWarmth", kind: "BEHAVIOR", label: "\u062F\u0641\u0621 \u0627\u0644\u0639\u0644\u0627\u0642\u0627\u062A", value: 1, min: 0.3, max: 2, step: 0.1 },
    { key: "behavior.birthRate", kind: "BEHAVIOR", label: "\u0645\u0639\u062F\u0644 \u0627\u0644\u062E\u0644\u0641\u0629", value: 1, min: 0, max: 2, step: 0.1 },
    { key: "system.ubi", kind: "SYSTEM", label: "\u062F\u062E\u0644 \u0623\u0633\u0627\u0633\u064A \u0644\u0643\u0644 \u0645\u0648\u0627\u0637\u0646", value: false },
    { key: "system.foodSubsidy", kind: "SYSTEM", label: "\u062F\u0639\u0645 \u063A\u0630\u0627\u0626\u064A", value: false },
    { key: "system.schoolRequired", kind: "SYSTEM", label: "\u0627\u0644\u062A\u0639\u0644\u064A\u0645 \u0625\u0644\u0632\u0627\u0645\u064A \u0644\u0644\u0623\u0637\u0641\u0627\u0644", value: true },
    { key: "system.rentCycleDays", kind: "SYSTEM", label: "\u062F\u0648\u0631\u0629 \u0627\u0644\u0625\u064A\u062C\u0627\u0631 (\u064A\u0648\u0645)", value: 3, min: 2, max: 7, step: 1 },
    { key: "ui.showMinimap", kind: "UI", label: "\u0625\u0638\u0647\u0627\u0631 \u0627\u0644\u062E\u0631\u064A\u0637\u0629 \u0627\u0644\u0645\u0635\u063A\u0631\u0629", value: true },
    { key: "ui.showThoughts", kind: "UI", label: "\u0625\u0638\u0647\u0627\u0631 \u0623\u0641\u0643\u0627\u0631 \u0627\u0644\u0645\u0648\u0627\u0637\u0646\u064A\u0646", value: true },
    { key: "ui.showWeather", kind: "UI", label: "\u0625\u0638\u0647\u0627\u0631 \u0627\u0644\u0637\u0642\u0633", value: true },
    { key: "ui.panel.economy", kind: "UI", label: "\u0648\u0627\u062C\u0647\u0629 \u0627\u0644\u0627\u0642\u062A\u0635\u0627\u062F", value: true },
    { key: "ui.panel.feed", kind: "UI", label: "\u0648\u0627\u062C\u0647\u0629 \u0627\u0644\u0623\u062E\u0628\u0627\u0631", value: true },
    { key: "ui.panel.codex", kind: "UI", label: "\u0648\u0627\u062C\u0647\u0629 \u0643\u0648\u062F \u0627\u0644\u0645\u062F\u064A\u0646\u0629", value: true }
  ];
}
function buildCodex() {
  const rules = defaultRules();
  return {
    version: 1,
    rules,
    history: [{
      id: "ver-1",
      version: 1,
      day: 0,
      timeMin: 0,
      authorId: null,
      authorName: "\u0627\u0644\u0646\u0638\u0627\u0645",
      summary: "\u0627\u0644\u0625\u0635\u062F\u0627\u0631 \u0627\u0644\u0623\u0648\u0644 \u0645\u0646 \u0643\u0648\u062F \u0627\u0644\u0645\u062F\u064A\u0646\u0629",
      diff: [],
      snapshot: rules.map((r) => ({ ...r })),
      kind: "INIT"
    }]
  };
}
function buildImages() {
  return { background: null, citizens: {}, buildings: {}, kinds: {}, floors: {} };
}
function buildWorld(citizenCount = DEFAULT_CITIZENS) {
  const citizens = buildCitizens(citizenCount);
  const buildings = buildBuildings();
  for (const b of buildings) {
    if (b.ownerId && !citizens.some((c) => c.id === b.ownerId)) b.ownerId = null;
  }
  return {
    version: 2,
    citizenCount,
    codex: buildCodex(),
    images: buildImages(),
    government: { mode: "RULER", mayorId: null, councilIds: [], electionDay: 0, approved: 0, rejected: 0, buildFee: 120 },
    petitions: [],
    scenario: "NORMAL",
    day: 1,
    timeMin: 7 * 60 + 30,
    weather: "CLEAR",
    weatherUntil: 12 * 60,
    treasury: 12e3,
    inflation: 1,
    gdp: 0,
    happiness: 62,
    unemployment: 0.17,
    gini: 0.38,
    citizens,
    agents: [],
    entityCap: ENTITY_CAP,
    buildings,
    market: buildMarket(),
    policies: {
      incomeTaxPct: 10,
      salesTaxPct: 6,
      minWage: 45,
      interestRateCap: 4,
      enforcement: 60,
      foodSubsidy: false,
      ubi: false
    },
    billboard: { text: "\u0623\u0647\u0644\u0627\u064B \u0628\u0643\u0645 \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0627\u0644\u0623\u0648\u0644\u0649. \u0627\u0639\u0645\u0644\u0648\u0627\u060C \u0648\u0627\u0628\u0646\u0648\u0627\u060C \u0648\u062E\u0644\u0651\u0648\u0627 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u062A\u0643\u0628\u0631.", day: 0, timeMin: 0, reactions: [], active: false },
    orders: [],
    log: [],
    history: [],
    stats: { marriages: 0, divorces: 0, crimes: 0, arrests: 0, evictions: 0, bankruptcies: 0, strikes: 0, orders: 0 },
    seq: 1,
    rngSeed: 20270101
  };
}

// src/engine/path.ts
function buildBlocked(buildings) {
  const g = new Uint8Array(GRID_W * GRID_H);
  for (const b of buildings) {
    for (let y = b.y; y < b.y + b.h; y++) {
      for (let x = b.x; x < b.x + b.w; x++) {
        if (x >= 0 && y >= 0 && x < GRID_W && y < GRID_H) g[y * GRID_W + x] = 1;
      }
    }
  }
  return g;
}
var N4 = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, 1.4142],
  [1, -1, 1.4142],
  [-1, 1, 1.4142],
  [-1, -1, 1.4142]
];
function findPath(grid2, sx, sy, tx, ty) {
  const startX = Math.round(sx), startY = Math.round(sy);
  let goalX = Math.round(tx), goalY = Math.round(ty);
  const inside = (x, y) => x >= 0 && y >= 0 && x < GRID_W && y < GRID_H;
  if (!inside(goalX, goalY)) return [];
  if (grid2[goalY * GRID_W + goalX]) {
    let best = null;
    let bestD = 1e9;
    for (let y = goalY - 3; y <= goalY + 3; y++) {
      for (let x = goalX - 3; x <= goalX + 3; x++) {
        if (!inside(x, y) || grid2[y * GRID_W + x]) continue;
        const d = Math.hypot(x - goalX, y - goalY);
        if (d < bestD) {
          bestD = d;
          best = [x, y];
        }
      }
    }
    if (!best) return [];
    goalX = best[0];
    goalY = best[1];
  }
  let cx = startX, cy = startY;
  if (!inside(cx, cy) || grid2[cy * GRID_W + cx]) {
    let found = false;
    for (let r = 1; r <= 4 && !found; r++) {
      for (let dy = -r; dy <= r && !found; dy++) {
        for (let dx = -r; dx <= r && !found; dx++) {
          const x = startX + dx, y = startY + dy;
          if (inside(x, y) && !grid2[y * GRID_W + x]) {
            cx = x;
            cy = y;
            found = true;
          }
        }
      }
    }
    if (!found) return [];
  }
  const start = cy * GRID_W + cx;
  const goal = goalY * GRID_W + goalX;
  if (start === goal) return [{ x: cx, y: cy }];
  const size = GRID_W * GRID_H;
  const gScore = new Float32Array(size).fill(Infinity);
  const fScore = new Float32Array(size).fill(Infinity);
  const came = new Int32Array(size).fill(-1);
  const open = [start];
  const inOpen = new Uint8Array(size);
  inOpen[start] = 1;
  gScore[start] = 0;
  const h = (i) => {
    const x = i % GRID_W, y = i / GRID_W | 0;
    const dx = Math.abs(x - goalX), dy = Math.abs(y - goalY);
    return dx + dy + (1.4142 - 2) * Math.min(dx, dy);
  };
  fScore[start] = h(start);
  let guard = 0;
  while (open.length && guard++ < 2e4) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (fScore[open[i]] < fScore[open[bi]]) bi = i;
    const current = open.splice(bi, 1)[0];
    inOpen[current] = 0;
    if (current === goal) {
      const out = [];
      let n = current;
      while (n !== -1) {
        out.push({ x: n % GRID_W, y: n / GRID_W | 0 });
        n = came[n];
      }
      out.reverse();
      return out;
    }
    const cxp = current % GRID_W, cyp = current / GRID_W | 0;
    for (const [dx, dy, cost] of N4) {
      const nx = cxp + dx, ny = cyp + dy;
      if (!inside(nx, ny)) continue;
      const ni = ny * GRID_W + nx;
      if (grid2[ni]) continue;
      if (dx !== 0 && dy !== 0) {
        if (grid2[cyp * GRID_W + nx] || grid2[ny * GRID_W + cxp]) continue;
      }
      const tentative = gScore[current] + cost;
      if (tentative < gScore[ni]) {
        came[ni] = current;
        gScore[ni] = tentative;
        fScore[ni] = tentative + h(ni);
        if (!inOpen[ni]) {
          open.push(ni);
          inOpen[ni] = 1;
        }
      }
    }
  }
  return [];
}

// src/engine/util.ts
var clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
var round2 = (v) => Math.round(v * 100) / 100;
function pick(arr, r) {
  return arr[Math.floor(r() * arr.length) % arr.length];
}
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}
var nowAbs = (w) => w.day * MIN_PER_DAY + w.timeMin;
var uid = (w, prefix = "e") => `${prefix}${w.seq++}`;
function log(w, kind, text, citizenId, importance = 3) {
  w.log.unshift({
    id: uid(w, "log"),
    day: w.day,
    timeMin: Math.floor(w.timeMin),
    kind,
    text,
    citizenId,
    importance
  });
  if (w.log.length > 500) w.log.length = 500;
}
function remember(c, day, timeMin, kind, text, importance = 3) {
  c.memory.unshift({
    id: `${c.id}-${day}-${Math.floor(timeMin)}-${c.memory.length}`,
    day,
    timeMin: Math.floor(timeMin),
    kind,
    text,
    importance
  });
  if (c.memory.length > 100) c.memory.length = 100;
}
var dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

// src/engine/worldState.ts
var world = buildWorld();
var grid = buildBlocked(world.buildings);
var getGrid = () => grid;
function rebuildGrid() {
  grid = buildBlocked(world.buildings);
}
function loadWorld(snapshot) {
  Object.assign(world, snapshot);
  world.citizens.forEach((c) => {
    c.path = [];
    c.pathIndex = 0;
  });
  rebuildGrid();
}

// src/engine/brain.ts
function interpretBroadcast(w, text, c) {
  const t = text || "";
  const trustFactor = (c.trustInRuler - 50) / 50;
  const hate = (v) => v.some((k) => t.includes(k));
  const pickFor = (arr, salt) => arr[hash(c.id + salt + Math.floor(c.mood / 10)) % arr.length];
  const isTax = hate(["\u0636\u0631\u064A\u0628\u0629", "\u0636\u0631\u0627\u0626\u0628", "\u063A\u0631\u0627\u0645\u0629", "\u0631\u0633\u0648\u0645"]);
  const isHelp = hate(["\u062F\u0639\u0645", "\u0645\u0639\u0648\u0646\u0629", "\u0645\u0633\u0627\u0639\u062F\u0629", "\u0645\u062C\u0627\u0646\u064A", "\u0645\u0646\u062D\u0629", "\u0645\u0643\u0627\u0641\u0623\u0629"]);
  const isWork = hate(["\u0648\u0638\u064A\u0641\u0629", "\u0648\u0638\u0627\u0626\u0641", "\u0634\u063A\u0644", "\u0639\u0645\u0644", "\u062A\u0648\u0638\u064A\u0641"]);
  const isThreat = hate(["\u062A\u062D\u0630\u064A\u0631", "\u0639\u0642\u0627\u0628", "\u0625\u062E\u0644\u0627\u0621", "\u0637\u0631\u062F", "\u0645\u0645\u0646\u0648\u0639", "\u0627\u0639\u062A\u0642\u0627\u0644"]);
  const isLove = hate(["\u062D\u0628", "\u0632\u0648\u0627\u062C", "\u062C\u0648\u0627\u0632"]);
  const isStrike = hate(["\u0645\u0638\u0627\u0647\u0631\u0629", "\u0627\u062D\u062A\u062C\u0627\u062C", "\u0625\u0636\u0631\u0627\u0628"]);
  let mood = 0;
  let trust = 0;
  let sentiment = "NEUTRAL";
  let reaction = "";
  if (isTax) {
    mood = -6 - Math.round(c.traits.greed * 8);
    trust = -4;
    sentiment = "NEGATIVE";
    reaction = c.cash < 60 ? pickFor(["\u0636\u0631\u0627\u0626\u0628 \u062A\u0627\u0646\u064A\u061F \u0648\u0623\u0646\u0627 \u0623\u0635\u0644\u064B\u0627 \u0645\u0634 \u0644\u0627\u0642\u064A \u0622\u0643\u0644.", "\u0643\u0644 \u0634\u0647\u0631 \u0646\u0641\u0633 \u0627\u0644\u062D\u0643\u0627\u064A\u0629: \u0641\u0644\u0648\u0633 \u062A\u0637\u0644\u0639 \u0648\u0645\u0641\u064A\u0634 \u062D\u0627\u062C\u0629 \u0628\u062A\u0646\u0632\u0644."], "tax-poor") : pickFor([
      "\u0636\u0631\u0627\u0626\u0628 \u062C\u062F\u064A\u062F\u0629 \u0639\u0644\u0649 \u0645\u064A\u0646 \u0628\u0627\u0644\u0638\u0628\u0637\u061F",
      "\u0623\u0646\u0627 \u0628\u062F\u0641\u0639 \u0648\u0645\u0634 \u0634\u0627\u064A\u0641 \u062D\u0627\u062C\u0629 \u0628\u062A\u062A\u062D\u0633\u0646.",
      "\u0644\u0648 \u0627\u0644\u0641\u0644\u0648\u0633 \u062F\u064A \u0647\u062A\u062A\u0628\u0646\u064A \u0628\u064A\u0647\u0627 \u062D\u0627\u062C\u0629\u060C \u0623\u0642\u0648\u0644 \u0645\u0627\u0634\u064A.",
      "\u0643\u0644\u0627\u0645 \u0633\u0647\u0644 \u0639\u0644\u0649 \u0634\u0627\u0634\u0629 \u0643\u0628\u064A\u0631\u0629."
    ], "tax-rich");
  } else if (isHelp) {
    mood = 5 + Math.round(c.traits.empathy * 5);
    trust = 3;
    sentiment = "POSITIVE";
    reaction = c.needs.hunger > 55 ? pickFor(["\u0644\u0648 \u0627\u0644\u0643\u0644\u0627\u0645 \u062F\u0647 \u062D\u0642\u064A\u0642\u064A\u060C \u0623\u0646\u0627 \u0623\u0648\u0644 \u0648\u0627\u062D\u062F \u0647\u0631\u0648\u062D.", "\u0623\u062E\u064A\u0631\u064B\u0627 \u062D\u0627\u062C\u0629 \u062A\u0646\u0641\u0639 \u0627\u0644\u0646\u0627\u0633 \u0627\u0644\u0644\u064A \u0632\u064A\u064A."], "help-hungry") : pickFor([
      "\u0623\u062E\u064A\u0631\u064B\u0627 \u0643\u0644\u0627\u0645 \u0641\u064A \u0645\u0635\u0644\u062D\u0629 \u0627\u0644\u0646\u0627\u0633.",
      "\u0646\u0634\u0648\u0641 \u0627\u0644\u062A\u0646\u0641\u064A\u0630 \u0642\u0628\u0644 \u0645\u0627 \u0646\u0635\u062F\u0651\u0642.",
      "\u062F\u0647 \u0627\u0644\u0643\u0644\u0627\u0645 \u0627\u0644\u0644\u064A \u0643\u0627\u0646 \u0644\u0627\u0632\u0645 \u064A\u062A\u0642\u0627\u0644 \u0645\u0646 \u0632\u0645\u0627\u0646."
    ], "help-fed");
  } else if (isWork) {
    mood = 4;
    trust = 2;
    sentiment = "POSITIVE";
    reaction = c.cash < 80 ? pickFor(["\u0648\u0638\u0627\u0626\u0641\u061F \u0623\u0646\u0627 \u0645\u062D\u062A\u0627\u062C \u0648\u0627\u062D\u062F\u0629 \u0645\u0646 \u0625\u0645\u0628\u0627\u0631\u062D.", "\u0623\u0646\u0627 \u062C\u0627\u0647\u0632 \u0623\u0634\u062A\u063A\u0644 \u062D\u0627\u0644\u064B\u0627\u060C \u0641\u064A\u0646 \u0627\u0644\u0623\u0648\u0631\u0627\u0642\u061F"], "work-poor") : pickFor(["\u0641\u0631\u0635 \u0634\u063A\u0644 \u0643\u0648\u064A\u0633\u0629\u060C \u0628\u0633 \u0627\u0644\u0623\u062C\u0648\u0631\u061F", "\u0627\u0644\u0634\u063A\u0644 \u0645\u0634 \u0646\u0627\u0642\u0635\u060C \u0627\u0644\u0644\u064A \u0646\u0627\u0642\u0635 \u0627\u0644\u0623\u062C\u0631 \u0627\u0644\u0645\u062D\u062A\u0631\u0645."], "work-ok");
  } else if (isThreat) {
    mood = -6;
    trust = -5;
    sentiment = "NEGATIVE";
    reaction = c.traits.riskTolerance > 0.7 ? pickFor(["\u0627\u0644\u062A\u0647\u062F\u064A\u062F \u0645\u0634 \u0647\u064A\u0648\u0642\u0641\u0646\u064A.", "\u062E\u0627\u0641\u0648\u0627 \u0645\u0646 \u0627\u0644\u0644\u064A \u062C\u0627\u064A \u0645\u0634 \u0645\u0646 \u0627\u0644\u0644\u064A \u0623\u0646\u0627 \u0647\u0639\u0645\u0644\u0647."], "threat-rebel") : pickFor(["\u062E\u064A\u0631\u060C \u0641\u064A\u0647 \u062D\u0627\u062C\u0629 \u062A\u062D\u062A \u0627\u0644\u0633\u0637\u062D.", "\u0643\u0644\u0627\u0645 \u0627\u0644\u062A\u0647\u062F\u064A\u062F \u062F\u0647 \u0645\u0634 \u0645\u0637\u0645\u0651\u0646 \u062D\u062F."], "threat-calm");
  } else if (isLove) {
    mood = 3;
    trust = 1;
    sentiment = "POSITIVE";
    reaction = c.partnerId ? pickFor(["\u0623\u0646\u0627 \u0645\u0634\u063A\u0648\u0644 \u0628\u062D\u0643\u0627\u064A\u062A\u064A\u060C \u0628\u0633 \u0631\u0628\u0646\u0627 \u064A\u0643\u0645\u0644 \u0644\u0644\u0643\u0644.", "\u0627\u0644\u0643\u0644\u0627\u0645 \u062F\u0647 \u0628\u064A\u0648\u062D\u0651\u062F \u0627\u0644\u0646\u0627\u0633 \u0641\u0639\u0644\u064B\u0627."], "love-taken") : pickFor(["\u0627\u0644\u0643\u0644\u0627\u0645 \u062F\u0647 \u062D\u0644\u0648\u060C \u0628\u0633 \u0645\u064A\u0646 \u0641\u064A\u0646\u0627 \u0639\u0646\u062F\u0647 \u0648\u0642\u062A \u0644\u0644\u062D\u0628\u061F", "\u0644\u0648 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0641\u064A\u0647\u0627 \u062D\u0628 \u064A\u0628\u0642\u0649 \u0641\u064A\u0647\u0627 \u0623\u0645\u0644."], "love-single");
  } else if (isStrike) {
    const rebel = c.traits.riskTolerance > 0.6;
    mood = rebel ? 4 : -3;
    trust = -2;
    sentiment = rebel ? "POSITIVE" : "NEGATIVE";
    reaction = rebel ? pickFor(["\u0644\u0648 \u0627\u0644\u0646\u0627\u0633 \u0646\u0632\u0644\u062A\u060C \u0623\u0646\u0627 \u0645\u0639\u0627\u0647\u0645.", "\u0627\u0644\u0648\u0642\u0641\u0629 \u062F\u064A \u0623\u0642\u0644 \u062D\u0627\u062C\u0629 \u0646\u0642\u062F\u0631 \u0646\u0639\u0645\u0644\u0647\u0627."], "strike-yes") : pickFor(["\u0627\u0644\u0627\u062D\u062A\u062C\u0627\u062C \u0628\u064A\u0648\u0644\u0651\u062F \u0645\u0634\u0627\u0643\u0644\u060C \u0623\u062D\u0633\u0646 \u0646\u062A\u0643\u0644\u0645.", "\u0623\u0646\u0627 \u0645\u0634 \u0647\u062E\u0633\u0631 \u0634\u063A\u0644\u064A \u0639\u0634\u0627\u0646 \u0643\u0644\u0627\u0645."], "strike-no");
  } else {
    mood = Math.round(trustFactor * 4);
    trust = trustFactor > 0 ? 1 : -1;
    sentiment = trustFactor > 0.3 ? "POSITIVE" : trustFactor < -0.3 ? "NEGATIVE" : "NEUTRAL";
    reaction = trustFactor > 0.3 ? pickFor(["\u0643\u0644\u0627\u0645 \u0645\u0639\u0642\u0648\u0644\u060C \u0646\u0634\u0648\u0641 \u0627\u0644\u062A\u0646\u0641\u064A\u0630.", "\u0623\u0646\u0627 \u0645\u0639 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0637\u0648\u0644 \u0645\u0627 \u0641\u064A\u0647 \u0634\u063A\u0644 \u0648\u0623\u0645\u0627\u0646."], "gen-pos") : trustFactor < -0.3 ? pickFor(["\u0643\u0644\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0648\u0628\u0633\u060C \u0645\u0634 \u0623\u0648\u0644 \u0645\u0631\u0629.", "\u0634\u0627\u0634\u0629 \u0643\u0628\u064A\u0631\u0629 \u0648\u0635\u0648\u062A \u0639\u0627\u0644\u064A\u060C \u0648\u0627\u0644\u0646\u062A\u064A\u062C\u0629 \u0635\u0641\u0631."], "gen-neg") : pickFor(["\u0633\u0645\u0639\u062A. \u0646\u0634\u0648\u0641 \u0647\u064A\u062D\u0635\u0644 \u0625\u064A\u0647.", "\u062A\u0645\u0627\u0645\u060C \u0628\u0633 \u0623\u0646\u0627 \u0645\u0634 \u0645\u0642\u062A\u0646\u0639 \u0644\u0633\u0647."], "gen-mid");
  }
  if (c.needs.hunger > 70) mood -= 3;
  if (c.cash < 15) mood -= 2;
  if (c.debt > 250) {
    mood -= 2;
    trust -= 2;
  }
  if (c.maritalStatus === "MARRIED" && c.mood > 65) {
    mood += 1;
    trust += 1;
  }
  return { sentiment, reaction, moodDelta: mood, trustDelta: trust };
}
function freeSlotBuilding(w) {
  return w.buildings.find((b) => b.kind === "work" && b.jobs.some((j) => j.taken.length < j.slots));
}
function nearest(w, c, list) {
  let best;
  let bd = Infinity;
  for (const b of list) {
    const d = dist(c.x, c.y, b.doorX, b.doorY);
    if (d < bd) {
      bd = d;
      best = b;
    }
  }
  return best;
}
function decide(w, c) {
  const t = w.timeMin;
  if (c.isChild) {
    if (c.age < 6) {
      return {
        state: "IDLE",
        buildingId: c.homeBuildingId,
        thought: "\u0628\u0644\u0639\u0628 \u0641\u064A \u0627\u0644\u0628\u064A\u062A \u0648\u0645\u0633\u062A\u0646\u064A \u0623\u0628\u0648\u064A\u0627 \u064A\u0631\u062C\u0639.",
        reason: "\u0637\u0641\u0644 \u0635\u063A\u064A\u0631",
        durationMin: 120,
        data: { play: true }
      };
    }
    return {
      state: "IDLE",
      buildingId: "school",
      thought: "\u0639\u0646\u062F\u064A \u0645\u062F\u0631\u0633\u0629 \u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0629.",
      reason: "\u0648\u0642\u062A \u0627\u0644\u0645\u062F\u0631\u0633\u0629",
      durationMin: 300,
      data: { school: true }
    };
  }
  const hour = t / 60;
  const home = w.buildings.find((b) => b.id === c.homeBuildingId);
  const job = w.buildings.find((b) => b.id === c.jobBuildingId);
  const foodPrice = (w.market.find((m) => m.id === "food")?.price ?? 12) * (1 + w.policies.salesTaxPct / 100);
  const foodUnits = c.inventory.food ?? 0;
  const broke = c.cash < 20;
  if (w.billboard.active && c.unreadBroadcastDay < w.billboard.day && c.needs.hunger < 85 && c.state !== "JAILED") {
    return {
      state: "READING_BILLBOARD",
      buildingId: "billboard",
      thought: "\u0641\u064A\u0647 \u0625\u0639\u0644\u0627\u0646 \u062C\u062F\u064A\u062F \u0639\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629\u060C \u0644\u0627\u0632\u0645 \u0623\u0631\u0648\u062D \u0623\u0634\u0648\u0641.",
      reason: "\u0625\u0639\u0644\u0627\u0646 \u0627\u0644\u062D\u0627\u0643\u0645 \u0627\u0644\u062C\u062F\u064A\u062F \u0644\u0633\u0647 \u0645\u0627 \u0642\u0631\u064A\u062A\u0648\u0634",
      durationMin: 35,
      data: { goal: "billboard" }
    };
  }
  if (c.needs.hunger > 74) {
    if (foodUnits > 0) {
      return {
        state: "EATING",
        buildingId: c.homeBuildingId ?? "shelter",
        thought: "\u062C\u0639\u0627\u0646 \u062C\u062F\u064B\u0627\u060C \u0647\u0631\u0648\u062D \u0622\u0643\u0644 \u062D\u0627\u062C\u0629 \u0641\u064A \u0627\u0644\u0628\u064A\u062A.",
        reason: "\u0627\u0644\u062C\u0648\u0639 \u0639\u0627\u0644\u064A \u0648\u0639\u0646\u062F\u064A \u0623\u0643\u0644 \u0641\u064A \u0627\u0644\u0628\u064A\u062A",
        durationMin: 30,
        data: { eatFromHome: true }
      };
    }
    if (c.cash >= foodPrice) {
      const stall = nearest(w, c, w.buildings.filter((b) => b.kind === "market"));
      return {
        state: "SHOPPING",
        buildingId: stall?.id ?? "stallA",
        thought: "\u0645\u062D\u062A\u0627\u062C \u0623\u0634\u062A\u0631\u064A \u0623\u0643\u0644 \u0642\u0628\u0644 \u0645\u0627 \u0627\u0644\u062C\u0648\u0639 \u064A\u0632\u064A\u062F.",
        reason: "\u062C\u0648\u0639 \u0639\u0627\u0644\u064A \u0648\u0645\u0639\u0627\u064A\u0627 \u0641\u0644\u0648\u0633",
        durationMin: 25,
        data: { buy: "food" }
      };
    }
    return {
      state: "BEGGING",
      buildingId: "park",
      thought: "\u0645\u0634 \u0644\u0627\u0642\u064A \u0623\u0643\u0644 \u0648\u0645\u0634 \u0645\u0639\u0627\u064A\u0627 \u0641\u0644\u0648\u0633. \u0647\u0637\u0644\u0628 \u0645\u0646 \u062D\u062F.",
      reason: "\u062C\u0648\u0639 \u0628\u062F\u0648\u0646 \u0641\u0644\u0648\u0633",
      durationMin: 60,
      data: { beg: true }
    };
  }
  if (c.needs.energy < 20 && hour > 20) {
    return {
      state: "SLEEPING",
      buildingId: c.homeBuildingId ?? "shelter",
      thought: "\u062A\u0639\u0628\u062A\u060C \u0645\u062D\u062A\u0627\u062C \u0623\u0646\u0627\u0645.",
      reason: "\u0627\u0644\u0637\u0627\u0642\u0629 \u062E\u0644\u0635\u062A \u0648\u0627\u0644\u0648\u0642\u062A \u0644\u064A\u0644",
      durationMin: 420,
      data: {}
    };
  }
  if (c.needs.health < 45 && c.cash > 40) {
    return {
      state: "SHOPPING",
      buildingId: "clinic",
      thought: "\u0635\u062D\u062A\u064A \u0645\u0634 \u0643\u0648\u064A\u0633\u0629\u060C \u0644\u0627\u0632\u0645 \u0623\u0643\u0634\u0641.",
      reason: "\u0627\u0644\u0635\u062D\u0629 \u0645\u0646\u062E\u0641\u0636\u0629",
      durationMin: 40,
      data: { heal: true }
    };
  }
  if (job && c.jobId && hour >= job.openFrom / 60 && hour < job.openTo / 60 && !c.todayWorked) {
    return {
      state: "WORKING",
      buildingId: job.id,
      thought: `\u0634\u063A\u0644 \u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0629 \u0641\u064A ${job.nameAr}.`,
      reason: "\u0648\u0642\u062A \u0627\u0644\u0634\u063A\u0644 \u0648\u0645\u062D\u062A\u0627\u062C \u0627\u0644\u0642\u0628\u0636",
      durationMin: 240,
      data: { work: true }
    };
  }
  if (broke && !c.jobBuildingId) {
    const hireable = freeSlotBuilding(w);
    if (hireable) {
      return {
        state: "WORKING",
        buildingId: hireable.id,
        thought: `\u0645\u062D\u062A\u0627\u062C \u0623\u064A \u0634\u063A\u0644. ${hireable.nameAr} \u0641\u064A\u0647\u0627 \u0645\u0643\u0627\u0646.`,
        reason: "\u0645\u0641\u0644\u0633 \u0648\u0628\u064A\u062F\u0648\u0631 \u0639\u0644\u0649 \u0623\u064A \u062F\u062E\u0644",
        durationMin: 180,
        data: { work: true, hire: true }
      };
    }
    return {
      state: "BEGGING",
      buildingId: "park",
      thought: "\u0645\u0641\u064A\u0634 \u0634\u063A\u0644 \u0648\u0645\u0641\u064A\u0634 \u0641\u0644\u0648\u0633. \u0647\u0634\u062D\u062A \u0644\u062D\u062F \u0645\u0627 \u0631\u0628\u0646\u0627 \u064A\u0641\u0631\u062C\u0647\u0627.",
      reason: "\u0628\u0637\u0627\u0644\u0629 \u0648\u0641\u0642\u0631",
      durationMin: 90,
      data: { beg: true }
    };
  }
  if (c.needs.social < 42) {
    const spot2 = nearest(w, c, w.buildings.filter((b) => b.id === "cafe" || b.id === "park"));
    return {
      state: "IDLE",
      buildingId: spot2?.id ?? "cafe",
      thought: "\u0645\u062D\u062A\u0627\u062C \u0623\u0642\u0639\u062F \u0645\u0639 \u062D\u062F \u0648\u0623\u062A\u0643\u0644\u0645 \u0634\u0648\u064A\u0629.",
      reason: "\u0627\u0644\u0627\u062D\u062A\u064A\u0627\u062C \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u064A \u0645\u0646\u062E\u0641\u0636",
      durationMin: 90,
      data: { social: true }
    };
  }
  if (c.traits.romanceDrive > 0.45 && c.maritalStatus !== "MARRIED") {
    const candidate = w.citizens.filter((o) => o.id !== c.id && o.gender !== c.gender && o.maritalStatus !== "MARRIED").sort((a, b) => (c.relationships[b.id]?.romance ?? 0) - (c.relationships[a.id]?.romance ?? 0))[0];
    const rel = candidate ? c.relationships[candidate.id] : void 0;
    if (candidate && rel && (rel.romance > 25 || c.traits.romanceDrive > 0.7)) {
      return {
        state: "DATING",
        buildingId: "park",
        thought: `\u0646\u0641\u0633\u064A \u0623\u0642\u0639\u062F \u0645\u0639 ${candidate.name} \u0634\u0648\u064A\u0629.`,
        reason: "\u0645\u064A\u0648\u0644 \u0631\u0648\u0645\u0627\u0646\u0633\u064A",
        durationMin: 90,
        data: { dateWith: candidate.id }
      };
    }
  }
  const protestPull = (c.mood < 28 ? 1 : 0) * (c.traits.riskTolerance * 0.6 + (c.trustInRuler < 25 ? 0.6 : 0));
  if (c.mood < 28 && protestPull > 0.4) {
    return {
      state: "PROTESTING",
      buildingId: "billboard",
      thought: "\u0627\u0644\u0648\u0636\u0639 \u0643\u062F\u0647 \u0645\u0634 \u0645\u0642\u0628\u0648\u0644. \u0647\u0646\u0632\u0644 \u0627\u0644\u0633\u0627\u062D\u0629.",
      reason: "\u0645\u0632\u0627\u062C \u0633\u064A\u0626 \u0648\u062B\u0642\u0629 \u0636\u0639\u064A\u0641\u0629 \u0641\u064A \u0627\u0644\u062D\u0627\u0643\u0645",
      durationMin: 120,
      data: { protest: true }
    };
  }
  if (c.needs.purpose < 40) {
    const target = freeSlotBuilding(w) ?? w.buildings.find((b) => b.id === "construction");
    return {
      state: "IDLE",
      buildingId: target?.id ?? "park",
      thought: "\u0645\u0634 \u062D\u0627\u0633\u0633 \u0625\u0646\u064A \u0628\u0639\u0645\u0644 \u062D\u0627\u062C\u0629 \u0645\u0641\u064A\u062F\u0629. \u0647\u0631\u0648\u062D \u0623\u0634\u0648\u0641 \u0627\u0644\u062F\u0646\u064A\u0627.",
      reason: "\u0627\u062D\u062A\u064A\u0627\u062C \u0627\u0644\u0625\u062D\u0633\u0627\u0633 \u0628\u0627\u0644\u0647\u062F\u0641",
      durationMin: 70,
      data: { social: true }
    };
  }
  const spots = ["park", "cafe", "billboard", "stallA", "stallD"];
  const r = hash(c.id + Math.floor(t / 30)) / 2147483647;
  const spot = w.buildings.find((b) => b.id === spots[Math.floor(r * spots.length) % spots.length]);
  return {
    state: "IDLE",
    buildingId: spot?.id ?? home?.id ?? "park",
    thought: pick([
      "\u0647\u0644\u0641 \u0634\u0648\u064A\u0629 \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629.",
      "\u0645\u0641\u064A\u0634 \u062D\u0627\u062C\u0629 \u0645\u0633\u062A\u0639\u062C\u0644\u0629 \u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0629.",
      "\u0623\u0634\u0648\u0641 \u0627\u0644\u0646\u0627\u0633 \u0639\u0627\u0645\u0644\u0629 \u0625\u064A\u0647.",
      "\u0647\u0642\u0639\u062F \u0634\u0648\u064A\u0629 \u0641\u064A \u0627\u0644\u062D\u062F\u064A\u0642\u0629."
    ], () => hash(c.id + Math.floor(t / 17)) / 2147483647),
    reason: "\u0645\u0641\u064A\u0634 \u0623\u0648\u0644\u0648\u064A\u0629 \u0623\u0639\u0644\u0649",
    durationMin: 60,
    data: { wander: true }
  };
}

// src/engine/codex.ts
function rule(w, key) {
  return w.codex.rules.find((r) => r.key === key);
}
function ruleNum(w, key, dflt) {
  const r = rule(w, key);
  return typeof r?.value === "number" ? r.value : dflt;
}
function ruleBool(w, key, dflt) {
  const r = rule(w, key);
  return typeof r?.value === "boolean" ? r.value : dflt;
}
function syncPolicies(w) {
  w.policies.incomeTaxPct = ruleNum(w, "policy.incomeTaxPct", w.policies.incomeTaxPct);
  w.policies.salesTaxPct = ruleNum(w, "policy.salesTaxPct", w.policies.salesTaxPct);
  w.policies.minWage = ruleNum(w, "policy.minWage", w.policies.minWage);
  w.policies.interestRateCap = ruleNum(w, "policy.interestRateCap", w.policies.interestRateCap);
  w.policies.enforcement = ruleNum(w, "policy.enforcement", w.policies.enforcement);
  w.policies.ubi = ruleBool(w, "system.ubi", w.policies.ubi);
  w.policies.foodSubsidy = ruleBool(w, "system.foodSubsidy", w.policies.foodSubsidy);
}
function setRule(w, key, value, author, summary) {
  const r = rule(w, key);
  if (!r) return null;
  let next = value;
  if (typeof r.value === "number" && typeof value === "number") {
    next = clamp(Math.round(value * 100) / 100, r.min ?? -Infinity, r.max ?? Infinity);
  }
  if (next === r.value) return null;
  const from = r.value;
  r.value = next;
  syncPolicies(w);
  w.codex.version += 1;
  const version = {
    id: `ver-${w.codex.version}-${Math.floor(nowAbs(w))}`,
    version: w.codex.version,
    day: w.day,
    timeMin: Math.floor(w.timeMin),
    authorId: author.id,
    authorName: author.name,
    summary: summary ?? `\u062A\u0639\u062F\u064A\u0644 ${r.label}`,
    diff: [{ key, from, to: next }],
    snapshot: w.codex.rules.map((x) => ({ ...x })),
    kind: "EDIT"
  };
  w.codex.history.unshift(version);
  if (w.codex.history.length > 60) w.codex.history.length = 60;
  log(w, "SYSTEM", `\u{1F9E9} ${author.name} \u0639\u062F\u0651\u0644 \u0643\u0648\u062F \u0627\u0644\u0645\u062F\u064A\u0646\u0629: ${r.label} \u0645\u0646 ${String(from)} \u0625\u0644\u0649 ${String(next)}.`, author.id ?? void 0, 6);
  if (author.id) {
    const c = w.citizens.find((x) => x.id === author.id);
    if (c) remember(c, w.day, w.timeMin, "code", `\u0639\u062F\u0651\u0644\u062A \u0642\u0627\u0639\u062F\u0629 ${r.label} \u0644\u0640${String(next)}.`, 6);
  }
  return version;
}
function proposeEdit(w, c) {
  const options = [];
  const minWage = ruleNum(w, "policy.minWage", 45);
  const tax = ruleNum(w, "policy.salesTaxPct", 6);
  const enf = ruleNum(w, "policy.enforcement", 60);
  if (c.traits.empathy > 0.6) options.push({ key: "policy.minWage", value: minWage + 10, why: "\u0627\u0644\u0646\u0627\u0633 \u0645\u0634 \u0642\u0627\u062F\u0631\u0629 \u062A\u0639\u064A\u0634 \u0628\u0627\u0644\u0623\u062C\u0631 \u062F\u0647" });
  if (c.traits.greed > 0.6) options.push({ key: "policy.salesTaxPct", value: tax - 2, why: "\u0627\u0644\u0636\u0631\u064A\u0628\u0629 \u0628\u062A\u0642\u062A\u0644 \u0627\u0644\u062A\u062C\u0627\u0631\u0629" });
  if (c.traits.riskTolerance > 0.6 && c.mood < 45) options.push({ key: "policy.enforcement", value: enf - 10, why: "\u0627\u0644\u0623\u0645\u0646 \u0628\u064A\u0633\u062A\u062E\u062F\u0645 \u0642\u0648\u062A\u0647 \u0632\u064A\u0627\u062F\u0629" });
  if (c.traits.ambition > 0.7) options.push({ key: "system.ubi", value: true, why: "\u0644\u0627\u0632\u0645 \u062F\u062E\u0644 \u0623\u0633\u0627\u0633\u064A \u064A\u0645\u0646\u0639 \u0627\u0644\u0627\u0646\u0647\u064A\u0627\u0631" });
  if (c.traits.obedience > 0.7) options.push({ key: "policy.enforcement", value: enf + 10, why: "\u0627\u0644\u0646\u0638\u0627\u0645 \u0645\u062D\u062A\u0627\u062C \u062D\u0632\u0645 \u0623\u0643\u062A\u0631" });
  if (c.traits.pride > 0.7) options.push({ key: "ui.showMinimap", value: !ruleBool(w, "ui.showMinimap", true), why: "\u0627\u0644\u0648\u0627\u062C\u0647\u0629 \u0645\u062D\u062A\u0627\u062C\u0629 \u062A\u062A\u063A\u064A\u0631" });
  if (c.traits.ambition > 0.8) options.push({ key: "system.foodSubsidy", value: !ruleBool(w, "system.foodSubsidy", false), why: "\u0627\u0644\u0623\u0643\u0644 \u0623\u0633\u0627\u0633 \u0623\u064A \u0645\u062F\u064A\u0646\u0629" });
  if (c.traits.romanceDrive > 0.6) options.push({ key: "behavior.birthRate", value: ruleNum(w, "behavior.birthRate", 1) + 0.2, why: "\u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0645\u062D\u062A\u0627\u062C\u0629 \u0639\u064A\u0627\u0644" });
  if (!options.length) return null;
  const choice = options[Math.floor(Math.random() * options.length)];
  const r = rule(w, choice.key);
  if (!r) return null;
  if (r.value === choice.value) return null;
  return setRule(w, choice.key, choice.value, { id: c.id, name: c.name }, `${c.name}: ${choice.why}`);
}

// src/engine/economy.ts
var TARGET_STOCK = 100;
function salesTax(w, price) {
  return price * (1 + w.policies.salesTaxPct / 100);
}
function priceOf(w, id) {
  const c = w.market.find((m) => m.id === id);
  return c ? salesTax(w, c.price) : 0;
}
function updateMarket(w) {
  let indexSum = 0;
  for (const m of w.market) {
    const ratio = clamp(m.stock / TARGET_STOCK, 0.15, 2.2);
    const scarcity = (1 - ratio) * m.elasticity * 0.55;
    const demandPush = (m.demand - 1) * 0.12;
    let next = m.basePrice * (1 + scarcity + demandPush) * w.inflation;
    next = clamp(next, m.basePrice * 0.55, m.basePrice * 3.2);
    m.price = round2(m.price * 0.6 + next * 0.4);
    m.stock = clamp(m.stock + 8 - m.demand * 6, 0, 260);
    indexSum += m.price / m.basePrice;
  }
  const avgIndex = indexSum / w.market.length;
  w.inflation = round2(clamp(w.inflation * 0.85 + avgIndex * 0.15, 0.7, 2.4));
}
function taxIncome(w, gross) {
  const tax = gross * (w.policies.incomeTaxPct / 100);
  w.treasury += tax;
  return gross - tax;
}
function payShift(w, c, buildingId, ethic = 1) {
  const b = w.buildings.find((x) => x.id === buildingId);
  if (!b) return 0;
  const productivity = clamp(0.55 + 0.45 * (c.needs.energy / 100) * (c.needs.health / 100), 0.35, 1);
  let gross = Math.round(c.dailyWage * productivity * ethic * (0.8 + Math.random() * 0.4));
  if (b.ownerId === null) gross = Math.max(gross, Math.min(w.policies.minWage, c.dailyWage));
  const owner = b.ownerId ? w.citizens.find((x) => x.id === b.ownerId) : null;
  let paid = 0;
  if (owner) {
    paid = Math.min(gross, Math.max(0, owner.cash));
    owner.cash -= paid;
    if (paid < gross) {
      log(w, "ECON", `${owner.name} \u0645\u0634 \u0642\u0627\u062F\u0631 \u064A\u062F\u0641\u0639 \u0623\u062C\u0631 ${c.name} \u0643\u0627\u0645\u0644 (${paid}/${gross} \u0643\u0631\u064A\u062F\u062A).`, owner.id, 5);
      remember(owner, w.day, w.timeMin, "work", `\u0645\u0631\u062A\u0628 ${c.name} \u0643\u0627\u0646 \u062A\u0642\u064A\u0644 \u0639\u0644\u0649 \u062C\u064A\u0628\u064A.`, 4);
    }
  } else {
    paid = Math.min(gross, Math.max(0, w.treasury));
    w.treasury -= paid;
    if (paid < gross) log(w, "ECON", `\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0645\u0634 \u0643\u0641\u0627\u064A\u0629 \u0644\u062F\u0641\u0639 \u0623\u062C\u0631 ${c.name}.`, void 0, 6);
  }
  const net = taxIncome(w, paid);
  c.cash += net;
  c.todayWorked = true;
  c.needs.purpose = clamp(c.needs.purpose + 8, 0, 100);
  c.needs.energy = clamp(c.needs.energy - 10, 0, 100);
  recomputeNetWorth(c);
  log(w, "ECON", `${c.name} \u0642\u0628\u0636 ${Math.round(net)} \u0643\u0631\u064A\u062F\u062A \u0645\u0646 ${b.nameAr}.`, c.id, 2);
  remember(c, w.day, w.timeMin, "work", `\u0627\u0634\u062A\u063A\u0644\u062A \u0641\u064A ${b.nameAr} \u0648\u0642\u0628\u0636\u062A ${Math.round(net)} \u0643\u0631\u064A\u062F\u062A.`, 3);
  return net;
}
function buy(w, c, commodityId, qty = 1) {
  const m = w.market.find((x) => x.id === commodityId);
  if (!m) return false;
  const unit = salesTax(w, m.price);
  const total = unit * qty;
  if (c.cash < total || m.stock < qty) return false;
  c.cash -= total;
  w.treasury += unit * qty * (w.policies.salesTaxPct / 100);
  m.stock -= qty;
  m.demand = clamp(m.demand + 0.04, 0.3, 3);
  c.inventory[commodityId] = (c.inventory[commodityId] ?? 0) + qty;
  recomputeNetWorth(c);
  return true;
}
function consume(w, c, commodityId) {
  if ((c.inventory[commodityId] ?? 0) <= 0) return false;
  c.inventory[commodityId] -= 1;
  return true;
}
function collectRent(w, c) {
  if (!c.homeBuildingId) return;
  const home = w.buildings.find((b) => b.id === c.homeBuildingId);
  if (!home || !home.rent) return;
  const due = home.rent;
  if (c.cash >= due) {
    c.cash -= due;
    if (home.ownerId) {
      const owner = w.citizens.find((x) => x.id === home.ownerId);
      if (owner) owner.cash += due;
      else w.treasury += due;
    } else w.treasury += due;
    c.rentMissed = 0;
    c.creditScore = clamp(c.creditScore + 4, 300, 850);
    recomputeNetWorth(c);
    log(w, "ECON", `${c.name} \u062F\u0641\u0639 \u0625\u064A\u062C\u0627\u0631 ${due} \u0643\u0631\u064A\u062F\u062A \u0644\u0640${home.nameAr}.`, c.id, 2);
  } else {
    c.rentMissed += 1;
    c.creditScore = clamp(c.creditScore - 25, 300, 850);
    c.mood = clamp(c.mood - 8, 0, 100);
    log(w, "ECON", `${c.name} \u0645\u0627 \u062F\u0641\u0639\u0634 \u0627\u0644\u0625\u064A\u062C\u0627\u0631 (${c.rentMissed} \u0645\u0631\u0629).`, c.id, 6);
    remember(c, w.day, w.timeMin, "rent", "\u0627\u0644\u0625\u064A\u062C\u0627\u0631 \u0641\u0627\u062A\u0646\u064A\u060C \u0648\u0627\u0644\u0628\u0646\u0643 \u0647\u064A\u062E\u0635\u0645 \u0645\u0646 \u062F\u0631\u062C\u062A\u064A.", 6);
    if (c.rentMissed >= 2) evict(w, c);
  }
}
function evict(w, c) {
  const old = w.buildings.find((b) => b.id === c.homeBuildingId);
  if (old?.tenants) old.tenants = old.tenants.filter((t) => t !== c.id);
  c.homeBuildingId = "shelter";
  c.rentAmount = 0;
  c.rentMissed = 0;
  c.mood = clamp(c.mood - 20, 0, 100);
  c.creditScore = clamp(c.creditScore - 40, 300, 850);
  const shelter = w.buildings.find((b) => b.id === "shelter");
  if (shelter) {
    shelter.tenants = shelter.tenants ?? [];
    if (!shelter.tenants.includes(c.id)) shelter.tenants.push(c.id);
  }
  w.stats.evictions++;
  log(w, "ECON", `\u26A0\uFE0F ${c.name} \u0627\u062A\u0637\u0631\u062F \u0645\u0646 ${old?.nameAr ?? "\u0628\u064A\u062A\u0647"} \u0648\u0631\u0627\u062D \u0645\u0623\u0648\u0649 \u0627\u0644\u0637\u0648\u0627\u0631\u0626.`, c.id, 9);
  remember(c, w.day, w.timeMin, "rent", "\u0627\u062A\u0637\u0631\u062F\u062A \u0645\u0646 \u0628\u064A\u062A\u064A. \u0628\u0642\u064A\u062A \u0641\u064A \u0627\u0644\u0645\u0623\u0648\u0649.", 10);
}
function creditLimit(c) {
  const base = Math.max(0, (c.creditScore - 500) / 350) * 900;
  return Math.round(clamp(base - c.debt * 0.5, 0, 900));
}
function takeLoan(w, c, amount) {
  const limit = creditLimit(c);
  if (amount > limit || amount <= 0) {
    log(w, "ECON", `${c.name} \u0637\u0644\u0628 \u0642\u0631\u0636 ${amount} \u0643\u0631\u064A\u062F\u062A \u0648\u0627\u062A\u0631\u0641\u0636 (\u062D\u062F\u0651\u0647 ${limit}).`, c.id, 3);
    return false;
  }
  c.debt += amount;
  c.cash += amount;
  recomputeNetWorth(c);
  log(w, "ECON", `${c.name} \u062E\u062F \u0642\u0631\u0636 ${amount} \u0643\u0631\u064A\u062F\u062A \u0645\u0646 \u0627\u0644\u0628\u0646\u0643.`, c.id, 4);
  remember(c, w.day, w.timeMin, "loan", `\u062E\u062F\u062A \u0642\u0631\u0636 ${amount} \u0643\u0631\u064A\u062F\u062A\u060C \u0648\u0627\u0644\u0628\u0646\u0643 \u0647\u064A\u0627\u062E\u062F \u0641\u0648\u0627\u0626\u062F.`, 5);
  return true;
}
function accrueInterest(w) {
  const rate = w.policies.interestRateCap / 100;
  for (const c of w.citizens) {
    if (c.debt <= 0) continue;
    const interest = c.debt * rate;
    c.debt = round2(c.debt + interest);
    if (c.debt > 400 && c.cash > 30) {
      const take = Math.min(c.cash * 0.3, c.debt);
      c.cash -= take;
      c.debt -= take;
      log(w, "ECON", `\u0627\u0644\u0628\u0646\u0643 \u062E\u0635\u0645 ${Math.round(take)} \u0643\u0631\u064A\u062F\u062A \u0645\u0646 ${c.name} (\u062D\u062C\u0632 \u0639\u0644\u0649 \u0627\u0644\u0623\u062C\u0631).`, c.id, 5);
    }
    recomputeNetWorth(c);
    if (c.debt > 1200 && c.netWorth < -600) bankrupt(w, c);
  }
}
function bankrupt(w, c) {
  c.bankruptCount++;
  w.stats.bankruptcies++;
  const seized = Math.min(c.bankSavings, c.debt);
  c.bankSavings -= seized;
  c.debt = Math.max(0, c.debt - seized - 200);
  c.creditScore = clamp(c.creditScore - 90, 300, 850);
  c.mood = clamp(c.mood - 25, 0, 100);
  recomputeNetWorth(c);
  log(w, "ECON", `\u{1F4A5} ${c.name} \u0623\u0639\u0644\u0646 \u0625\u0641\u0644\u0627\u0633\u0647. \u0627\u0644\u0628\u0646\u0643 \u0635\u0627\u062F\u0631 ${Math.round(seized)} \u0643\u0631\u064A\u062F\u062A.`, c.id, 9);
  remember(c, w.day, w.timeMin, "bankrupt", "\u0623\u0641\u0644\u0633\u062A. \u0627\u0644\u0628\u0646\u0643 \u062E\u062F \u0627\u0644\u0644\u064A \u0641\u064A \u0627\u0644\u062D\u0633\u0627\u0628.", 10);
}
function dailyEconomy(w) {
  updateMarket(w);
  accrueInterest(w);
  for (const c of w.citizens) {
    if (c.traits.greed > 0.6 && c.cash > 200 && c.debt < 100) {
      const move = Math.min(c.cash - 100, 60);
      if (move > 0) {
        c.cash -= move;
        c.bankSavings += move;
      }
    }
    if (c.bankSavings > 0) c.bankSavings = round2(c.bankSavings * 1.001);
    recomputeNetWorth(c);
    c.todayWorked = false;
  }
  recomputeCityStats(w);
}
function recomputeCityStats(w) {
  const n = w.citizens.length;
  w.happiness = Math.round(w.citizens.reduce((s, c) => s + c.mood, 0) / n);
  const employed = w.citizens.filter((c) => c.jobBuildingId).length;
  w.unemployment = round2(1 - employed / n);
  w.gdp = Math.round(
    w.citizens.reduce((s, c) => s + Math.max(0, c.netWorth), 0) / 12 + w.citizens.filter((c) => c.jobBuildingId).reduce((s, c) => s + c.dailyWage, 0)
  );
  const wealth = w.citizens.map((c) => Math.max(0, c.netWorth)).sort((a, b) => a - b);
  const total = wealth.reduce((a, b) => a + b, 0) || 1;
  let cum = 0;
  let gini = 0;
  wealth.forEach((v, i) => {
    cum += v;
    gini += (2 * (i + 1) - wealth.length - 1) * v;
  });
  w.gini = round2(clamp(Math.abs(gini) / (wealth.length * total), 0, 1));
  w.history.push({
    day: w.day,
    gdp: w.gdp,
    cpi: round2(w.inflation * 100),
    treasury: Math.round(w.treasury),
    unemployment: w.unemployment,
    happiness: w.happiness,
    gini: w.gini
  });
  if (w.history.length > 60) w.history.shift();
}

// src/engine/social.ts
function bump(w, a, bId, d) {
  const rel = a.relationships[bId];
  if (!rel) return;
  if (d.affinity) rel.affinity = clamp(rel.affinity + d.affinity, -100, 100);
  if (d.trust) rel.trust = clamp(rel.trust + d.trust, -100, 100);
  if (d.romance) rel.romance = clamp(rel.romance + d.romance, 0, 100);
  if (d.rivalry) rel.rivalry = clamp(rel.rivalry + d.rivalry, 0, 100);
}
function socialize(w, a, b) {
  const rel = a.relationships[b.id];
  const relB = b.relationships[a.id];
  if (!rel || !relB) return;
  const chemistry = (a.traits.empathy + b.traits.empathy) / 2;
  const sameFaction = a.factionId && a.factionId === b.factionId;
  const aff = Math.round((2 + chemistry * 3 + (sameFaction ? 2 : 0)) * ruleNum(w, "behavior.socialWarmth", 1));
  bump(w, a, b.id, { affinity: aff, trust: 1 });
  bump(w, b, a.id, { affinity: aff, trust: 1 });
  if (a.gender !== b.gender && a.maritalStatus !== "MARRIED" && b.maritalStatus !== "MARRIED") {
    const drive = (a.traits.romanceDrive + b.traits.romanceDrive) / 2;
    const spark = Math.round(rel.affinity * 0.06 + drive * 3);
    if (spark > 0) {
      bump(w, a, b.id, { romance: spark });
      bump(w, b, a.id, { romance: spark });
    }
  }
  if (Math.random() < 0.28) {
    const third = w.citizens.filter((x) => x.id !== a.id && x.id !== b.id).sort(() => Math.random() - 0.5)[0];
    if (third) {
      const seed = a.relationships[third.id];
      const d = Math.round((seed?.affinity ?? 0) * 0.25);
      if (d !== 0) {
        bump(w, b, third.id, { affinity: d });
        log(w, "SOCIAL", `${a.name} \u0642\u0627\u0644 \u0644\u0640${b.name} \u0643\u0644\u0627\u0645 \u0639\u0646 ${third.name}.`, a.id, 2);
      }
    }
  }
  a.needs.social = clamp(a.needs.social + 12, 0, 100);
  b.needs.social = clamp(b.needs.social + 12, 0, 100);
  a.mood = clamp(a.mood + 3, 0, 100);
  b.mood = clamp(b.mood + 3, 0, 100);
}
function dateTick(w, a, b) {
  const rel = a.relationships[b.id];
  if (!rel) return;
  const chemistry = (a.traits.romanceDrive + b.traits.romanceDrive + a.traits.empathy + b.traits.empathy) / 4;
  const gain = Math.round(4 + chemistry * 8);
  bump(w, a, b.id, { romance: gain, affinity: 4 });
  bump(w, b, a.id, { romance: gain, affinity: 4 });
  a.needs.social = clamp(a.needs.social + 18, 0, 100);
  b.needs.social = clamp(b.needs.social + 18, 0, 100);
  a.mood = clamp(a.mood + 6, 0, 100);
  b.mood = clamp(b.mood + 6, 0, 100);
  if (a.maritalStatus === "SINGLE" && b.maritalStatus === "SINGLE" && rel.romance > 30) {
    a.maritalStatus = "DATING";
    b.maritalStatus = "DATING";
    a.partnerId = b.id;
    b.partnerId = a.id;
    log(w, "SOCIAL", `\u{1F49E} ${a.name} \u0648${b.name} \u0628\u0642\u0648\u0627 \u0641\u064A \u0639\u0644\u0627\u0642\u0629.`, a.id, 6);
    remember(a, w.day, w.timeMin, "romance", `\u0628\u062F\u0623\u062A \u0639\u0644\u0627\u0642\u0629 \u0645\u0639 ${b.name}.`, 7);
  }
}
function tryPropose(w, a) {
  if (!a.partnerId || a.maritalStatus === "MARRIED") return;
  const b = w.citizens.find((x) => x.id === a.partnerId);
  if (!b) return;
  const relA = a.relationships[b.id];
  const relB = b.relationships[a.id];
  if (!relA || !relB || relA.romance < 55) return;
  const chance = clamp(
    relB.romance * 0.5 + relB.affinity * 0.2 + (b.cash + b.bankSavings) * 0.01 - b.traits.pride * 15 + 25,
    5,
    95
  ) / 100;
  if (Math.random() < chance) {
    marry(w, a, b);
  } else {
    b.mood = clamp(b.mood - 4, 0, 100);
    log(w, "SOCIAL", `${a.name} \u0637\u0644\u0628 \u062C\u0648\u0627\u0632 \u0645\u0646 ${b.name} \u0648${b.name} \u0642\u0627\u0644\u062A/\u0642\u0627\u0644 \u0644\u0623.`, a.id, 6);
    remember(a, w.day, w.timeMin, "romance", `${b.name} \u0631\u0641\u0636 \u0627\u0644\u062C\u0648\u0627\u0632.`, 7);
  }
}
function marry(w, a, b) {
  a.maritalStatus = "MARRIED";
  b.maritalStatus = "MARRIED";
  a.partnerId = b.id;
  b.partnerId = a.id;
  const ha = w.buildings.find((x) => x.id === a.homeBuildingId);
  const hb = w.buildings.find((x) => x.id === b.homeBuildingId);
  const best = (ha?.rent ?? 0) >= (hb?.rent ?? 0) ? ha : hb;
  if (best) {
    for (const c of [a, b]) {
      const old = w.buildings.find((x) => x.id === c.homeBuildingId);
      if (old?.tenants) old.tenants = old.tenants.filter((t) => t !== c.id);
      c.homeBuildingId = best.id;
      c.rentAmount = best.rent ?? 0;
      best.tenants = best.tenants ?? [];
      if (!best.tenants.includes(c.id)) best.tenants.push(c.id);
    }
  }
  w.stats.marriages++;
  for (const c of [a, b]) {
    c.mood = clamp(c.mood + 18, 0, 100);
    c.trustInRuler = clamp(c.trustInRuler + 3, 0, 100);
    remember(c, w.day, w.timeMin, "marriage", `\u0627\u062A\u062C\u0648\u0632\u062A ${c.id === a.id ? b.name : a.name}.`, 9);
  }
  log(w, "SOCIAL", `\u{1F48D} ${a.name} \u0648${b.name} \u0627\u062A\u062C\u0648\u0632\u0648\u0627 \u0641\u064A \u0633\u062C\u0644 \u0627\u0644\u0632\u0648\u0627\u062C.`, a.id, 9);
}
function divorce(w, a, reason) {
  if (!a.partnerId) return;
  const b = w.citizens.find((x) => x.id === a.partnerId);
  if (!b) return;
  const joint = Math.max(0, a.cash + a.bankSavings - (b.cash + b.bankSavings));
  a.cash = Math.round((a.cash + b.cash) / 2);
  b.cash = a.cash;
  a.bankSavings = Math.round((a.bankSavings + b.bankSavings) / 2);
  b.bankSavings = a.bankSavings;
  a.debt = Math.round((a.debt + b.debt) / 2);
  b.debt = a.debt;
  a.maritalStatus = "DIVORCED";
  b.maritalStatus = "DIVORCED";
  a.partnerId = null;
  b.partnerId = null;
  bump(w, a, b.id, { romance: -100, rivalry: 25, affinity: -20 });
  bump(w, b, a.id, { romance: -100, rivalry: 25, affinity: -20 });
  a.mood = clamp(a.mood - 18, 0, 100);
  b.mood = clamp(b.mood - 18, 0, 100);
  a.creditScore = clamp(a.creditScore - 15, 300, 850);
  b.creditScore = clamp(b.creditScore - 15, 300, 850);
  recomputeNetWorth(a);
  recomputeNetWorth(b);
  w.stats.divorces++;
  log(w, "SOCIAL", `\u{1F494} ${a.name} \u0648${b.name} \u0627\u062A\u0637\u0644\u0642\u0648\u0627 (${reason}). \u0627\u0644\u0623\u0635\u0648\u0644 \u0627\u062A\u0642\u0633\u0645\u062A.`, a.id, 8);
  remember(a, w.day, w.timeMin, "divorce", `\u0637\u0644\u0642\u062A ${b.name} \u0628\u0633\u0628\u0628 ${reason}.`, 9);
}
function commitCrime(w, c) {
  const target = w.citizens.filter((x) => x.id !== c.id && x.cash > 60).sort((a, b) => b.cash - a.cash)[0];
  const amount = Math.min(30 + Math.round(Math.random() * 40), target ? Math.floor(target.cash * 0.25) : 0);
  c.crimesCommitted++;
  w.stats.crimes++;
  if (target && amount > 0) {
    target.cash -= amount;
    c.cash += amount;
    log(w, "CRIME", `\u{1F6A8} ${c.name} \u0633\u0631\u0642 ${amount} \u0643\u0631\u064A\u062F\u062A \u0645\u0646 ${target.name}.`, c.id, 8);
    remember(c, w.day, w.timeMin, "crime", `\u0633\u0631\u0642\u062A ${amount} \u0643\u0631\u064A\u062F\u062A \u0645\u0646 ${target.name} \u0644\u0623\u0646\u064A \u0643\u0646\u062A \u0645\u062D\u062A\u0627\u062C.`, 8);
    remember(target, w.day, w.timeMin, "crime", `${c.name} \u0633\u0631\u0642\u0646\u064A. \u0645\u0634 \u0647\u0633\u0627\u0645\u062D\u0647.`, 8);
    bump(w, target, c.id, { affinity: -30, trust: -40, rivalry: 35 });
    const guard = w.citizens.find((x) => x.jobBuildingId === "security");
    if (guard) arrest(w, guard, c);
    else {
      c.mood = clamp(c.mood - 5, 0, 100);
      log(w, "CRIME", `${c.name} \u0647\u0631\u0628 \u0648\u0645\u062D\u062F\u0634 \u0644\u062D\u0642\u0647.`, c.id, 5);
    }
  } else {
    const m = w.market[0];
    m.stock = Math.max(0, m.stock - 5);
    log(w, "CRIME", `${c.name} \u062D\u0627\u0648\u0644 \u064A\u0633\u0631\u0642 \u0645\u0646 \u0627\u0644\u0633\u0648\u0642 \u0648\u0641\u0634\u0644.`, c.id, 4);
  }
}
function arrest(w, guard, criminal) {
  const enforcement = w.policies.enforcement / 100;
  const caught = Math.random() < 0.35 + enforcement * 0.55;
  if (!caught) {
    log(w, "CRIME", `${guard.name} \u062D\u0627\u0648\u0644 \u064A\u0645\u0633\u0643 ${criminal.name} \u0628\u0633 ${criminal.name} \u0647\u0631\u0628.`, guard.id, 5);
    return;
  }
  w.stats.arrests++;
  guard.needs.purpose = clamp(guard.needs.purpose + 6, 0, 100);
  guard.trustInRuler = clamp(guard.trustInRuler + 2, 0, 100);
  log(w, "CRIME", `\u{1F694} ${guard.name} \u0642\u0628\u0636 \u0639\u0644\u0649 ${criminal.name}.`, guard.id, 8);
  remember(criminal, w.day, w.timeMin, "crime", `${guard.name} \u0642\u0628\u0636 \u0639\u0644\u064A\u0651.`, 8);
  trial(w, criminal);
}
function trial(w, c) {
  const fine = Math.round(clamp(60 + Math.random() * 120, 40, 260));
  const lenient = w.policies.enforcement < 45;
  if (c.cash >= fine) {
    c.cash -= fine;
    w.treasury += fine;
    c.mood = clamp(c.mood - 6, 0, 100);
    recomputeNetWorth(c);
    log(w, "COURT", `\u2696\uFE0F \u0627\u0644\u0645\u062D\u0643\u0645\u0629 \u063A\u0631\u0651\u0645\u062A ${c.name} ${fine} \u0643\u0631\u064A\u062F\u062A.`, c.id, 7);
    remember(c, w.day, w.timeMin, "court", `\u0627\u062A\u063A\u0631\u0651\u0645\u062A ${fine} \u0643\u0631\u064A\u062F\u062A \u0641\u064A \u0627\u0644\u0645\u062D\u0643\u0645\u0629.`, 7);
  } else if (lenient && Math.random() < 0.5) {
    log(w, "COURT", `\u2696\uFE0F ${c.name} \u0627\u062A\u062D\u0643\u0645 \u0639\u0644\u064A\u0647 \u0628\u062E\u062F\u0645\u0629 \u0645\u062C\u062A\u0645\u0639\u064A\u0629 \u0628\u062F\u0644 \u0627\u0644\u062D\u0628\u0633.`, c.id, 6);
    c.needs.energy = clamp(c.needs.energy - 20, 0, 100);
  } else {
    const days = 1 + Math.floor(Math.random() * 2);
    c.jailedUntilDay = w.day + days;
    c.state = "JAILED";
    c.path = [];
    const d = w.buildings.find((b) => b.id === "detention");
    if (d) {
      c.x = d.doorX;
      c.y = d.doorY;
      c.targetX = d.doorX;
      c.targetY = d.doorY;
    }
    c.mood = clamp(c.mood - 15, 0, 100);
    log(w, "COURT", `\u{1F512} ${c.name} \u0627\u062A\u062D\u0628\u0633 ${days} \u064A\u0648\u0645 \u0641\u064A \u0645\u0631\u0643\u0632 \u0627\u0644\u0627\u062D\u062A\u062C\u0627\u0632.`, c.id, 9);
    remember(c, w.day, w.timeMin, "jail", `\u0627\u062A\u062D\u0628\u0633\u062A ${days} \u064A\u0648\u0645.`, 9);
  }
}
function factionTick(w) {
  for (const c of w.citizens) {
    if (c.factionId) continue;
    if (c.mood < 30 && c.traits.riskTolerance > 0.5) {
      c.factionId = "REBELS";
      log(w, "SOCIAL", `${c.name} \u0627\u0646\u0636\u0645 \u0644\u062C\u0645\u0627\u0639\u0629 \u0627\u0644\u0645\u062A\u0645\u0631\u062F\u064A\u0646.`, c.id, 6);
    } else if (c.traits.greed > 0.6 && c.cash > 250) {
      c.factionId = "SYNDICATE";
      log(w, "SOCIAL", `${c.name} \u0627\u0646\u0636\u0645 \u0644\u0646\u0642\u0627\u0628\u0629 \u0627\u0644\u062A\u062C\u0627\u0631.`, c.id, 4);
    } else if (c.traits.empathy > 0.7 && c.cash < 120) {
      c.factionId = "GUILD";
      log(w, "SOCIAL", `${c.name} \u0627\u0646\u0636\u0645 \u0644\u0646\u0642\u0627\u0628\u0629 \u0627\u0644\u0639\u0645\u0627\u0644.`, c.id, 4);
    }
  }
}
function strikeCheck(w) {
  const angry = w.citizens.filter((c) => c.mood < 32 && (c.factionId === "REBELS" || c.factionId === "GUILD"));
  const protestWeight = ruleNum(w, "behavior.protestTendency", 1);
  const threshold = Math.max(2, Math.round(3 / Math.max(0.2, protestWeight)));
  if (angry.length >= threshold && w.happiness < 42) {
    w.stats.strikes++;
    for (const c of angry) {
      c.state = "PROTESTING";
      c.currentThought = "\u0625\u062D\u0646\u0627 \u0645\u0636\u0631\u0628\u064A\u0646 \u0644\u062D\u062F \u0645\u0627 \u0627\u0644\u0623\u062C\u0648\u0631 \u062A\u062A\u062D\u0633\u0646.";
      c.mood = clamp(c.mood + 4, 0, 100);
      remember(c, w.day, w.timeMin, "strike", "\u0646\u0632\u0644\u062A \u0625\u0636\u0631\u0627\u0628 \u0645\u0639 \u0627\u0644\u0639\u0645\u0627\u0644.", 8);
    }
    w.treasury = Math.max(0, w.treasury - 180);
    log(w, "SOCIAL", `\u270A \u0625\u0636\u0631\u0627\u0628 \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629: ${angry.map((c) => c.name).join("\u060C ")} \u0648\u0642\u0651\u0641\u0648\u0627 \u0627\u0644\u0634\u063A\u0644.`, void 0, 9);
  }
}
function dailySocial(w) {
  factionTick(w);
  for (const c of w.citizens) {
    if (c.state === "JAILED") continue;
    if (c.maritalStatus === "DATING" && c.partnerId && Math.random() < 0.3) tryPropose(w, c);
    if (c.maritalStatus === "MARRIED" && c.partnerId) {
      const rel = c.relationships[c.partnerId];
      const stress = (c.debt > 300 ? 25 : 0) + (rel?.rivalry ?? 0) * 0.5 + (c.mood < 25 ? 20 : 0);
      if (stress > 45 && Math.random() < 0.35) {
        divorce(w, c, c.debt > 300 ? "\u0636\u063A\u0637 \u0627\u0644\u062F\u064A\u0648\u0646" : "\u062E\u0644\u0627\u0641\u0627\u062A \u0645\u062A\u0643\u0631\u0631\u0629");
      }
    }
    const desperate = c.cash < 15 && c.needs.hunger > 65;
    const greedy = c.traits.greed > 0.7 && c.traits.honesty < 0.45 && c.cash < 90;
    const crimeWeight = ruleNum(w, "behavior.crimeTendency", 1);
    if ((desperate || greedy) && Math.random() < (0.18 + c.traits.riskTolerance * 0.2) * crimeWeight) {
      commitCrime(w, c);
    }
    for (const other of w.citizens) {
      if (other.id === c.id) continue;
      const rel = c.relationships[other.id];
      if (!rel) continue;
      if (Math.abs(rel.affinity) > 4) rel.affinity = Math.round(rel.affinity * 0.99);
      if (rel.rivalry > 0) rel.rivalry = Math.round(rel.rivalry * 0.985);
    }
  }
  strikeCheck(w);
}
function nearbyCitizens(w, c, radius = 3) {
  return w.citizens.filter((o) => o.id !== c.id && o.state !== "JAILED" && dist(c.x, c.y, o.x, o.y) <= radius);
}

// src/engine/gov.ts
var ICONS = ["\u{1F3D7}\uFE0F", "\u{1F3ED}", "\u{1F3EC}", "\u{1F3EA}", "\u{1F3A8}", "\u{1F3AC}", "\u{1F9EA}", "\u{1F69C}"];
function filePetition(w, c) {
  if (c.cash < 60) return null;
  const kindRoll = Math.random();
  let kind = "PROJECT";
  let title = "";
  let detail = "";
  let amount;
  let fee = 25;
  let spec;
  if (kindRoll < 0.4 && c.cash > w.government.buildFee + 200) {
    kind = "BUILD";
    fee = w.government.buildFee;
    const ideas = [
      ["\u0648\u0631\u0634\u0629 \u062E\u0627\u0635\u0629", "work", "\u{1F527}"],
      ["\u0645\u062E\u0628\u0632 \u0635\u063A\u064A\u0631", "work", "\u{1F35E}"],
      ["\u0645\u062D\u0644 \u0647\u062F\u0648\u0645", "market", "\u{1F457}"],
      ["\u0643\u0634\u0643 \u0623\u0643\u0644", "market", "\u{1F35E}"],
      ["\u0627\u0633\u062A\u0648\u062F\u064A\u0648 \u062A\u0635\u0645\u064A\u0645", "work", "\u{1F3A8}"],
      ["\u0645\u0632\u0631\u0639\u0629 \u0633\u0637\u0648\u062D", "work", "\u{1F331}"]
    ];
    const idea = ideas[Math.floor(Math.random() * ideas.length)];
    title = `\u0637\u0644\u0628 \u062A\u0631\u062E\u064A\u0635 \u0628\u0646\u0627\u0621: ${idea[0]}`;
    detail = `\u0639\u0627\u064A\u0632 \u0623\u0628\u0646\u064A ${idea[0]} \u0641\u064A \u0623\u0631\u0636 \u0641\u0627\u0636\u064A\u0629 \u0648\u0623\u0634\u063A\u0651\u0644 \u0641\u064A\u0647\u0627 \u0646\u0641\u0633\u064A. \u0627\u0644\u0631\u0633\u0648\u0645 ${fee} \u0643\u0631\u064A\u062F\u062A \u062C\u0627\u0647\u0632\u0629.`;
    spec = { nameAr: `${idea[0]} ${c.name}`, icon: idea[2] || ICONS[0], kind: idea[1], w: 7, h: 5 };
  } else if (kindRoll < 0.62 && c.cash < 90) {
    kind = "LOAN";
    amount = 120;
    title = `\u0637\u0644\u0628 \u0642\u0631\u0636 ${amount} \u0643\u0631\u064A\u062F\u062A`;
    detail = "\u0627\u0644\u0648\u0636\u0639 \u0648\u0627\u0642\u0641 \u0648\u0645\u062D\u062A\u0627\u062C \u0633\u064A\u0648\u0644\u0629 \u0623\u0634\u062A\u0631\u064A \u0628\u064A\u0647\u0627 \u0628\u0636\u0627\u0639\u0629 \u0648\u0623\u0631\u062C\u0651\u0639 \u0627\u0644\u0642\u0631\u0636.";
  } else if (kindRoll < 0.8) {
    kind = "LAW";
    title = "\u0637\u0644\u0628 \u062A\u0639\u062F\u064A\u0644 \u0642\u0627\u0646\u0648\u0646 \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629";
    detail = c.traits.empathy > 0.5 ? "\u0645\u062D\u062A\u0627\u062C\u064A\u0646 \u0631\u0641\u0639 \u0627\u0644\u062D\u062F \u0627\u0644\u0623\u062F\u0646\u0649 \u0644\u0644\u0623\u062C\u0631 \u0623\u0648 \u062F\u0639\u0645 \u063A\u0630\u0627\u0626\u064A." : "\u0627\u0644\u0636\u0631\u0627\u064A\u0628 \u0628\u0642\u062A \u062A\u0642\u064A\u0644\u0629 \u0639\u0644\u0649 \u0627\u0644\u0634\u063A\u0644 \u0648\u0627\u0644\u062A\u062C\u0627\u0631\u0629.";
  } else {
    kind = "PROJECT";
    fee = 40;
    title = "\u0637\u0644\u0628 \u0645\u0648\u0627\u0641\u0642\u0629 \u0639\u0644\u0649 \u0645\u0634\u0631\u0648\u0639";
    detail = "\u0639\u0627\u064A\u0632 \u0623\u0641\u062A\u062D \u0645\u0634\u0631\u0648\u0639 \u0635\u063A\u064A\u0631 \u0648\u0623\u0634\u063A\u0651\u0644 \u0641\u064A\u0647 \u062D\u062F \u0645\u0646 \u0627\u0644\u0645\u062F\u064A\u0646\u0629.";
  }
  if (c.cash < fee) return null;
  c.cash -= fee;
  w.treasury += fee;
  const petition = {
    id: uid(w, "pet"),
    citizenId: c.id,
    kind,
    title,
    detail,
    amount,
    fee,
    day: w.day,
    status: "PENDING",
    spec
  };
  w.petitions.unshift(petition);
  if (w.petitions.length > 40) w.petitions.length = 40;
  log(w, "ORDER", `\u{1F4DC} ${c.name} \u0642\u062F\u0651\u0645 \u0639\u0631\u064A\u0636\u0629 \u0644\u0644\u062D\u0627\u0643\u0645: ${title} (\u0631\u0633\u0648\u0645 ${fee} \u0643\u0631\u064A\u062F\u062A).`, c.id, 6);
  remember(c, w.day, w.timeMin, "petition", `\u0642\u062F\u0651\u0645\u062A \u0639\u0631\u064A\u0636\u0629: ${title}.`, 5);
  return petition;
}
function decidePetition(w, petitionId, approve, byName, byId) {
  const p = w.petitions.find((x) => x.id === petitionId);
  if (!p || p.status !== "PENDING") return;
  const c = w.citizens.find((x) => x.id === p.citizenId);
  p.status = approve ? "APPROVED" : "REJECTED";
  p.decidedDay = w.day;
  p.decidedBy = byName;
  if (!c) return;
  if (approve) {
    w.government.approved++;
    if (p.kind === "BUILD" && p.spec) {
      const b = newBuilding(
        w,
        `bld${w.seq++}`,
        p.spec.nameAr,
        p.spec.kind,
        p.spec.icon,
        c.id,
        [{ id: "owner-job", title: "\u0635\u0627\u062D\u0628 \u0627\u0644\u0645\u0634\u0631\u0648\u0639", wage: 55, slots: 1, taken: [c.id] }]
      );
      if (b) {
        c.jobBuildingId = b.id;
        c.jobId = "owner-job";
        c.dailyWage = 55;
        log(w, "ECON", `\u{1F3D7}\uFE0F \u0627\u0644\u062A\u0631\u062E\u064A\u0635 \u0627\u062A\u0648\u0627\u0641\u0642: ${c.name} \u0628\u0646\u0649 ${b.nameAr}.`, c.id, 8);
      }
    } else if (p.kind === "LOAN" && p.amount) {
      const amt = Math.min(p.amount, w.treasury);
      w.treasury -= amt;
      c.cash += amt;
      c.debt += amt;
      log(w, "ECON", `\u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0648\u0627\u0641\u0642\u062A \u0639\u0644\u0649 \u0642\u0631\u0636 ${amt} \u0643\u0631\u064A\u062F\u062A \u0644\u0640${c.name}.`, c.id, 6);
    } else if (p.kind === "LAW") {
      proposeEdit(w, c);
      log(w, "SYSTEM", `\u2696\uFE0F ${c.name} \u0648\u0627\u0641\u0642 \u0627\u0644\u062D\u0627\u0643\u0645 \u0639\u0644\u0649 \u062A\u0639\u062F\u064A\u0644\u0647 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064A.`, c.id, 5);
    } else {
      c.cash += 60;
      log(w, "ECON", `\u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0627\u062A\u0648\u0627\u0641\u0642 \u0639\u0644\u064A\u0647\u060C ${c.name} \u0628\u062F\u0623 \u064A\u0634\u062A\u063A\u0644 \u0641\u064A\u0647.`, c.id, 5);
    }
    c.mood = clamp(c.mood + 10, 0, 100);
    c.trustInRuler = clamp(c.trustInRuler + 7, 0, 100);
    p.reply = "\u0627\u062A\u0648\u0627\u0641\u0642 \u0639\u0644\u0649 \u0637\u0644\u0628\u0643.";
  } else {
    w.government.rejected++;
    c.mood = clamp(c.mood - 9, 0, 100);
    c.trustInRuler = clamp(c.trustInRuler - 7, 0, 100);
    p.reply = "\u0637\u0644\u0628\u0643 \u0627\u062A\u0631\u0641\u0636.";
    log(w, "ORDER", `\u274C ${c.name} \u0639\u0631\u064A\u0636\u062A\u0647 \u0627\u062A\u0631\u0641\u0636\u062A: ${p.title}.`, c.id, 6);
    remember(c, w.day, w.timeMin, "petition", `\u0639\u0631\u064A\u0636\u062A\u064A \u0627\u062A\u0631\u0641\u0636\u062A (${p.title}).`, 6);
  }
  if (approve) {
    log(w, "ORDER", `\u2705 ${byName} \u0648\u0627\u0641\u0642 \u0639\u0644\u0649 \u0639\u0631\u064A\u0636\u0629 ${c.name}: ${p.title}.`, c.id, 7);
    remember(c, w.day, w.timeMin, "petition", `\u0639\u0631\u064A\u0636\u062A\u064A \u0627\u062A\u0648\u0627\u0641\u0642\u062A (${p.title}).`, 6);
  }
}
function mayorAutoDecide(w) {
  if (w.government.mode !== "AUTONOMY" || !w.government.mayorId) return;
  const mayor = w.citizens.find((x) => x.id === w.government.mayorId);
  if (!mayor) return;
  const pending = w.petitions.filter((p) => p.status === "PENDING");
  for (const p of pending.slice(0, 2)) {
    const citizen = w.citizens.find((x) => x.id === p.citizenId);
    const rel = citizen ? mayor.relationships[citizen.id] : void 0;
    const score = (rel?.affinity ?? 0) * 0.5 + (rel?.trust ?? 0) * 0.3 + mayor.traits.empathy * 25 - (p.kind === "BUILD" ? 8 : 0) + (p.kind === "LOAN" ? 4 : 0);
    decidePetition(w, p.id, score > 0, `${mayor.name} (\u0627\u0644\u0639\u0645\u062F\u0629)`, mayor.id);
  }
}

// src/engine/actions.ts
var FREE_PLOTS = [
  { x: 52, y: 46, w: 8, h: 5 },
  { x: 62, y: 46, w: 8, h: 5 },
  { x: 72, y: 46, w: 6, h: 5 },
  { x: 52, y: 52, w: 8, h: 5 },
  { x: 62, y: 52, w: 8, h: 5 }
];
var MALE_NAMES = ["\u064A\u0648\u0633\u0641", "\u062D\u0645\u0632\u0629", "\u0645\u0627\u0644\u0643", "\u0623\u0645\u064A\u0631", "\u062E\u0627\u0644\u062F", "\u0633\u064A\u0641", "\u0628\u0644\u0627\u0644", "\u0623\u0646\u0633"];
var FEMALE_NAMES = ["\u0645\u0644\u0643", "\u062C\u0646\u0649", "\u0644\u064A\u0646\u0627", "\u062D\u0644\u0627", "\u0631\u0648\u0627\u0646", "\u0634\u0647\u062F", "\u062F\u064A\u0646\u0627", "\u0644\u0645\u0627\u0631"];
function entityCount(w) {
  return w.citizens.length + w.agents.length;
}
function haveChild(w, a, b) {
  if (entityCount(w) >= Math.min(w.entityCap, ENTITY_CAP)) {
    log(w, "SOCIAL", `\u0645\u0641\u064A\u0634 \u0645\u0643\u0627\u0646 \u0644\u0643\u064A\u0627\u0646 \u062C\u062F\u064A\u062F \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629 (\u0627\u0644\u0633\u0642\u0641 ${ENTITY_CAP}).`, a.id, 3);
    return null;
  }
  const gender = Math.random() < 0.5 ? "M" : "F";
  const name = gender === "M" ? MALE_NAMES[Math.floor(Math.random() * MALE_NAMES.length)] : FEMALE_NAMES[Math.floor(Math.random() * FEMALE_NAMES.length)];
  const blend = (x, y) => clamp((x + y) / 2 + (Math.random() - 0.5) * 0.2, -1, 1);
  const id = `k${w.seq++}`;
  const home = w.buildings.find((x) => x.id === a.homeBuildingId);
  const child = {
    id,
    name,
    gender,
    age: 0,
    role: "\u0637\u0641\u0644",
    bio: `\u0627\u0628\u0646 ${a.name} \u0648${b.name}. \u0644\u0633\u0647 \u0628\u064A\u0643\u0628\u0631 \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629.`,
    avatarColor: gender === "M" ? "#7cc4ff" : "#ffb3d1",
    spriteStyle: 20 + w.seq % 6,
    needs: { hunger: 20, energy: 80, health: 90, hygiene: 70, social: 60, purpose: 30, safety: 75 },
    traits: {
      obedience: blend(a.traits.obedience, b.traits.obedience),
      ambition: blend(a.traits.ambition, b.traits.ambition),
      empathy: blend(a.traits.empathy, b.traits.empathy),
      greed: blend(a.traits.greed, b.traits.greed),
      pride: blend(a.traits.pride, b.traits.pride),
      riskTolerance: blend(a.traits.riskTolerance, b.traits.riskTolerance),
      romanceDrive: blend(a.traits.romanceDrive, b.traits.romanceDrive),
      honesty: blend(a.traits.honesty, b.traits.honesty)
    },
    mood: 75,
    trustInRuler: 50,
    cash: 0,
    bankSavings: 0,
    debt: 0,
    creditScore: 600,
    dailyWage: 0,
    rentAmount: 0,
    rentDueDay: 7,
    netWorth: 0,
    bankruptCount: 0,
    rentMissed: 0,
    jobBuildingId: null,
    jobId: null,
    homeBuildingId: a.homeBuildingId,
    factionId: null,
    currentZone: home?.nameAr ?? "\u0627\u0644\u062D\u064A \u0627\u0644\u0633\u0643\u0646\u064A",
    x: (home?.doorX ?? a.x) + (Math.random() - 0.5),
    y: (home?.doorY ?? a.y) + (Math.random() - 0.5),
    targetX: 0,
    targetY: 0,
    state: "IDLE",
    currentThought: "\u0647\u0643\u0628\u0631 \u0648\u0623\u0628\u0642\u0649 \u062D\u0627\u062C\u0629 \u0643\u0628\u064A\u0631\u0629.",
    lastDecisionReason: "\u0637\u0641\u0644 \u062C\u062F\u064A\u062F",
    partnerId: null,
    maritalStatus: "SINGLE",
    relationships: {},
    memory: [{ id: `${id}-born`, day: w.day, timeMin: Math.floor(w.timeMin), kind: "birth", text: `\u0627\u062A\u0648\u0644\u062F\u062A \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629\u060C \u0623\u0628\u0648\u064A\u0651\u0627 ${a.name} \u0648${b.name}.`, importance: 10 }],
    inventory: {},
    path: [],
    pathIndex: 0,
    actionUntil: 0,
    actionData: {},
    jailedUntilDay: 0,
    unreadBroadcastDay: 0,
    lastOrderAction: null,
    lastOrderReply: "",
    todayWorked: false,
    strikes: 0,
    crimesCommitted: 0,
    goal: "\u064A\u0643\u0628\u0631 \u0648\u064A\u0644\u0627\u0642\u064A \u0645\u0643\u0627\u0646\u0647 \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629",
    routine: { wake: 7 * 60, sleep: 21 * 60 },
    cooldown: {},
    isChild: true,
    skill: 5,
    inventions: [],
    aiModel: null,
    parents: [a.id, b.id],
    children: [],
    bornDay: w.day,
    allowance: 0
  };
  child.targetX = child.x;
  child.targetY = child.y;
  for (const other of w.citizens) {
    child.relationships[other.id] = { affinity: 20, trust: 15, romance: 0, rivalry: 0 };
    other.relationships[child.id] = { affinity: 25, trust: 20, romance: 0, rivalry: 0 };
  }
  w.citizens.push(child);
  a.children.push(child.id);
  b.children.push(child.id);
  a.mood = clamp(a.mood + 12, 0, 100);
  b.mood = clamp(b.mood + 12, 0, 100);
  log(w, "SOCIAL", `\u{1F476} ${a.name} \u0648${b.name} \u062E\u0644\u0641\u0648\u0627 ${name}. \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0628\u0642\u0649 \u0641\u064A\u0647\u0627 ${w.citizens.length} \u0645\u0648\u0627\u0637\u0646.`, child.id, 10);
  remember(a, w.day, w.timeMin, "birth", `\u0627\u062A\u0648\u0644\u062F ${name}.`, 10);
  remember(b, w.day, w.timeMin, "birth", `\u0627\u062A\u0648\u0644\u062F ${name}.`, 10);
  return child;
}
function createAgent(w, c) {
  const owned = w.agents.filter((a) => a.ownerId === c.id);
  if (owned.length >= 2) return null;
  if (entityCount(w) >= Math.min(w.entityCap, ENTITY_CAP)) return null;
  const agent = {
    id: `ag${w.seq++}`,
    ownerId: c.id,
    name: `\u0648\u0643\u064A\u0644 ${c.name}`,
    role: c.jobBuildingId ? "\u0645\u0633\u0627\u0639\u062F \u0641\u064A \u0627\u0644\u0634\u063A\u0644" : "\u0645\u062F\u064A\u0631 \u0645\u0634\u0631\u0648\u0639 \u0635\u063A\u064A\u0631",
    level: 1,
    createdDay: w.day,
    incomePerDay: 18 + Math.floor(c.skill / 5),
    status: "ACTIVE",
    memory: [`${c.name} \u0628\u0646\u0627\u0646\u064A \u064A\u0648\u0645 ${w.day} \u0639\u0634\u0627\u0646 \u0623\u0633\u0627\u0639\u062F\u0647.`]
  };
  w.agents.push(agent);
  log(w, "SYSTEM", `\u{1F916} ${c.name} \u0628\u0646\u0649 \u0648\u0643\u064A\u0644 AI \u0627\u0633\u0645\u0647 \xAB${agent.name}\xBB (\u0645\u0633\u062A\u0648\u0649 ${agent.level}).`, c.id, 7);
  remember(c, w.day, w.timeMin, "agent", `\u0628\u0646\u064A\u062A \u0648\u0643\u064A\u0644 AI \u0628\u064A\u0634\u062A\u063A\u0644 \u0645\u0639\u0627\u064A\u0627.`, 8);
  return agent;
}
function newBuilding(w, id, nameAr, kind, icon, ownerId, jobs, rent) {
  const plot = FREE_PLOTS.find((p) => !w.buildings.some((b2) => b2.x < p.x + p.w && b2.x + b2.w > p.x && b2.y < p.y + p.h && b2.y + b2.h > p.y));
  if (!plot) return null;
  const b = {
    id,
    nameAr,
    kind,
    x: plot.x,
    y: plot.y,
    w: plot.w,
    h: plot.h,
    doorX: plot.x + Math.floor(plot.w / 2),
    doorY: plot.y + plot.h + 1,
    capacity: 2,
    ownerId,
    upkeep: 12,
    openFrom: 7 * 60,
    openTo: 20 * 60,
    jobs,
    rent,
    tenants: [],
    color: "#2b3b57",
    icon
  };
  w.buildings.push(b);
  rebuildGrid();
  return b;
}
function sellFromInventory(w, c) {
  const item = Object.entries(c.inventory).find(([k, v]) => v > 0 && k !== "food");
  if (!item) return false;
  const [id, qty] = item;
  const m = w.market.find((x) => x.id === id);
  if (!m) return false;
  const price = Math.round(m.price * 0.75) * qty;
  c.inventory[id] = 0;
  c.cash += price;
  m.stock += qty;
  recomputeNetWorth(c);
  log(w, "ECON", `${c.name} \u0628\u0627\u0639 ${qty} ${m.nameAr} \u0628\u0640${price} \u0643\u0631\u064A\u062F\u062A.`, c.id, 2);
  remember(c, w.day, w.timeMin, "trade", `\u0628\u0639\u062A ${m.nameAr} \u0648\u062D\u0635\u0651\u0644\u062A ${price} \u0643\u0631\u064A\u062F\u062A.`, 3);
  return true;
}
var ACTIONS = [
  {
    id: "buy-supplies",
    label: "\u064A\u0634\u062A\u0631\u064A \u0645\u0624\u0648\u0646\u0629",
    weight: (w, c) => !c.isChild && (c.inventory.food ?? 0) < 2 && c.cash > 30 ? 1.4 : 0,
    run: (w, c) => {
      if (buy(w, c, "food", 2)) {
        log(w, "ECON", `${c.name} \u0627\u0634\u062A\u0631\u0649 \u0645\u0624\u0648\u0646\u0629 \u0644\u0628\u064A\u062A\u0647.`, c.id, 1);
        c.currentThought = "\u0627\u0634\u062A\u0631\u064A\u062A \u0623\u0643\u0644 \u064A\u0643\u0641\u064A \u0643\u0627\u0645 \u064A\u0648\u0645.";
      }
    }
  },
  {
    id: "sell-goods",
    label: "\u064A\u0628\u064A\u0639 \u062D\u0627\u062C\u0629",
    weight: (w, c) => Object.entries(c.inventory).some(([k, v]) => v > 0 && k !== "food") ? 0.8 : 0,
    run: (w, c) => {
      sellFromInventory(w, c);
    }
  },
  {
    id: "quit-job",
    label: "\u064A\u0633\u062A\u0642\u064A\u0644",
    weight: (w, c) => {
      if (!c.jobBuildingId || c.isChild) return 0;
      const bad = c.mood < 32 || c.dailyWage < ruleNum(w, "policy.minWage", 45) || c.trustInRuler < 20;
      return bad ? 1.1 : 0;
    },
    run: (w, c) => {
      const b = w.buildings.find((x) => x.id === c.jobBuildingId);
      const j = b?.jobs.find((x) => x.id === c.jobId);
      if (j) j.taken = j.taken.filter((t) => t !== c.id);
      log(w, "ECON", `\u{1F6AA} ${c.name} \u0627\u0633\u062A\u0642\u0627\u0644 \u0645\u0646 ${b?.nameAr ?? "\u0634\u063A\u0644\u0647"}.`, c.id, 5);
      remember(c, w.day, w.timeMin, "work", `\u0633\u064A\u0628\u062A \u0627\u0644\u0634\u063A\u0644 \u0641\u064A ${b?.nameAr}.`, 6);
      c.jobBuildingId = null;
      c.jobId = null;
      c.dailyWage = 0;
      c.mood = clamp(c.mood + 4, 0, 100);
      c.currentThought = "\u0645\u0634 \u0647\u0634\u062A\u063A\u0644 \u0641\u064A \u0645\u0643\u0627\u0646 \u064A\u0638\u0644\u0645\u0646\u064A.";
    }
  },
  {
    id: "hire-someone",
    label: "\u064A\u0648\u0638\u0651\u0641 \u062D\u062F",
    weight: (w, c) => {
      if (c.isChild) return 0;
      const owned = w.buildings.filter((b) => b.ownerId === c.id);
      const freeSlot = owned.some((b) => b.jobs.some((j) => j.taken.length < j.slots));
      const unemployed = w.citizens.some((x) => !x.jobBuildingId && !x.isChild && x.state !== "JAILED");
      return freeSlot && unemployed && c.cash > 150 ? 1.2 : 0;
    },
    run: (w, c) => {
      const b = w.buildings.find((x) => x.ownerId === c.id && x.jobs.some((j) => j.taken.length < j.slots));
      const slot = b?.jobs.find((j) => j.taken.length < j.slots);
      const target = w.citizens.find((x) => !x.jobBuildingId && !x.isChild && x.state !== "JAILED");
      if (!b || !slot || !target) return;
      slot.taken.push(target.id);
      target.jobBuildingId = b.id;
      target.jobId = slot.id;
      target.dailyWage = slot.wage;
      log(w, "ECON", `${c.name} \u0648\u0638\u0651\u0641 ${target.name} \u0641\u064A ${b.nameAr} \u0628\u0640${slot.wage} \u0643\u0631\u064A\u062F\u062A.`, c.id, 5);
      remember(target, w.day, w.timeMin, "work", `${c.name} \u0634\u063A\u0651\u0644\u0646\u064A \u0641\u064A ${b.nameAr}.`, 5);
      bump(w, target, c.id, { affinity: 10, trust: 8 });
    }
  },
  {
    id: "open-business",
    label: "\u064A\u0641\u062A\u062D \u0645\u0634\u0631\u0648\u0639",
    weight: (w, c) => c.isChild ? 0 : c.cash > 420 && !w.buildings.some((b) => b.ownerId === c.id && b.kind === "market") ? 0.9 : 0,
    run: (w, c) => {
      const id = `biz${w.seq++}`;
      const commodity = w.market[Math.floor(Math.random() * w.market.length)].id;
      const b = newBuilding(
        w,
        id,
        `\u0645\u0634\u0631\u0648\u0639 ${c.name}`,
        "market",
        "\u{1F3EA}",
        c.id,
        [{ id: "vendor", title: "\u0628\u0627\u0626\u0639", wage: 40, slots: 1, taken: [] }]
      );
      if (!b) return;
      b.stallCommodity = commodity;
      c.cash -= 350;
      recomputeNetWorth(c);
      log(w, "ECON", `\u{1F3EA} ${c.name} \u0641\u062A\u062D \u0645\u0634\u0631\u0648\u0639 \u062C\u062F\u064A\u062F \xAB${b.nameAr}\xBB.`, c.id, 7);
      remember(c, w.day, w.timeMin, "business", "\u0641\u062A\u062D\u062A \u0645\u0634\u0631\u0648\u0639\u064A \u0627\u0644\u062E\u0627\u0635.", 8);
      c.currentThought = "\u0628\u0642\u064A\u062A \u0635\u0627\u062D\u0628 \u0645\u0634\u0631\u0648\u0639.";
      c.traits.ambition = clamp(c.traits.ambition + 0.05, -1, 1);
    }
  },
  {
    id: "borrow",
    label: "\u064A\u0633\u062A\u0644\u0641",
    weight: (w, c) => !c.isChild && c.cash < 70 && c.debt < 400 ? 1 : 0,
    run: (w, c) => {
      const amount = 80;
      if (takeLoan(w, c, amount)) c.currentThought = "\u062E\u062F\u062A \u0642\u0631\u0636\u060C \u0648\u0644\u0627\u0632\u0645 \u0623\u0633\u062F\u062F\u0647.";
    }
  },
  {
    id: "repay-debt",
    label: "\u064A\u0633\u062F\u062F \u062F\u064A\u0646",
    weight: (w, c) => c.debt > 0 && c.cash > 180 ? 1.2 : 0,
    run: (w, c) => {
      const pay = Math.min(c.cash - 100, c.debt);
      if (pay <= 0) return;
      c.cash -= pay;
      c.debt -= pay;
      w.treasury += pay * 0.1;
      recomputeNetWorth(c);
      c.creditScore = clamp(c.creditScore + 12, 300, 850);
      log(w, "ECON", `${c.name} \u0633\u062F\u0651\u062F ${Math.round(pay)} \u0643\u0631\u064A\u062F\u062A \u0645\u0646 \u062F\u064A\u0646\u0647.`, c.id, 4);
      remember(c, w.day, w.timeMin, "loan", "\u0633\u062F\u0651\u062F\u062A \u062C\u0632\u0621 \u0645\u0646 \u0627\u0644\u062F\u064A\u0646 \u0648\u062F\u0631\u062C\u062A\u064A \u0627\u062A\u062D\u0633\u0646\u062A.", 4);
    }
  },
  {
    id: "peer-loan",
    label: "\u064A\u0633\u0644\u0641 \u0635\u0627\u062D\u0628\u0647",
    weight: (w, c) => c.cash > 250 && w.citizens.some((x) => x.id !== c.id && x.cash < 30 && (c.relationships[x.id]?.trust ?? 0) > 10) ? 0.7 : 0,
    run: (w, c) => {
      const poor = w.citizens.filter((x) => x.id !== c.id && x.cash < 30 && (c.relationships[x.id]?.trust ?? 0) > 5).sort((a, b) => (c.relationships[b.id]?.trust ?? 0) - (c.relationships[a.id]?.trust ?? 0))[0];
      if (!poor) return;
      const amount = 60;
      c.cash -= amount;
      poor.cash += amount;
      poor.debt += amount;
      recomputeNetWorth(c);
      recomputeNetWorth(poor);
      bump(w, poor, c.id, { affinity: 20, trust: 25 });
      bump(w, c, poor.id, { trust: 5 });
      log(w, "SOCIAL", `${c.name} \u0633\u0644\u0641 ${poor.name} ${amount} \u0643\u0631\u064A\u062F\u062A \u0645\u0646 \u063A\u064A\u0631 \u0641\u0648\u0627\u0626\u062F.`, c.id, 5);
      remember(poor, w.day, w.timeMin, "loan", `${c.name} \u0633\u0627\u0639\u062F\u0646\u064A \u0628\u0641\u0644\u0648\u0633.`, 6);
    }
  },
  {
    id: "argue",
    label: "\u064A\u062A\u062E\u0627\u0646\u0642",
    weight: (w, c) => {
      const rival = Object.entries(c.relationships).find(([, r]) => r.rivalry > 45);
      return rival && c.mood < 50 ? 0.9 : 0;
    },
    run: (w, c) => {
      const entry = Object.entries(c.relationships).filter(([, r]) => r.rivalry > 40).sort((a, b) => b[1].rivalry - a[1].rivalry)[0];
      const other = entry ? w.citizens.find((x) => x.id === entry[0]) : null;
      if (!other) return;
      bump(w, c, other.id, { affinity: -12, rivalry: 10 });
      bump(w, other, c.id, { affinity: -12, rivalry: 12 });
      c.mood = clamp(c.mood - 5, 0, 100);
      other.mood = clamp(other.mood - 6, 0, 100);
      log(w, "SOCIAL", `\u{1F620} ${c.name} \u0627\u062A\u062E\u0627\u0646\u0642 \u0645\u0639 ${other.name} \u0641\u064A ${c.currentZone}.`, c.id, 5);
      remember(c, w.day, w.timeMin, "conflict", `\u0627\u062A\u062E\u0627\u0646\u0642\u062A \u0645\u0639 ${other.name}.`, 5);
      remember(other, w.day, w.timeMin, "conflict", `${c.name} \u0632\u0639\u0651\u0642 \u0639\u0644\u064A\u0651.`, 5);
    }
  },
  {
    id: "compliment",
    label: "\u064A\u062C\u0627\u0645\u0644 \u062D\u062F",
    weight: (w, c) => c.traits.empathy > 0.4 && c.mood > 45 ? 0.6 : 0,
    run: (w, c) => {
      const friend = w.citizens.filter((x) => x.id !== c.id)[Math.floor(Math.random() * (w.citizens.length - 1))];
      if (!friend) return;
      bump(w, friend, c.id, { affinity: 8, trust: 5 });
      bump(w, c, friend.id, { affinity: 5 });
      log(w, "SOCIAL", `${c.name} \u062C\u0627\u0645\u0644 ${friend.name} \u0648\u0636\u062D\u0651\u0643\u0647.`, c.id, 1);
    }
  },
  {
    id: "change-job",
    label: "\u064A\u063A\u064A\u0651\u0631 \u0645\u0647\u0646\u062A\u0647",
    weight: (w, c) => {
      if (c.isChild || !c.jobBuildingId) return 0;
      const better = w.buildings.find((b) => b.kind === "work" && b.jobs.some((j) => j.taken.length < j.slots && j.wage > c.dailyWage + 10));
      return better ? 0.6 : 0;
    },
    run: (w, c) => {
      const old = w.buildings.find((x) => x.id === c.jobBuildingId);
      const oldJob = old?.jobs.find((j) => j.id === c.jobId);
      if (oldJob) oldJob.taken = oldJob.taken.filter((t) => t !== c.id);
      const target = w.buildings.find((b) => b.kind === "work" && b.jobs.some((j) => j.taken.length < j.slots && j.wage > c.dailyWage + 10));
      const slot = target?.jobs.find((j) => j.taken.length < j.slots);
      if (!target || !slot) return;
      slot.taken.push(c.id);
      c.jobBuildingId = target.id;
      c.jobId = slot.id;
      c.dailyWage = slot.wage;
      log(w, "ECON", `${c.name} \u063A\u064A\u0651\u0631 \u0645\u0647\u0646\u062A\u0647 \u0644\u0640${slot.title} \u0641\u064A ${target.nameAr} \u0628\u0640${slot.wage} \u0643\u0631\u064A\u062F\u062A.`, c.id, 5);
      remember(c, w.day, w.timeMin, "work", `\u063A\u064A\u0651\u0631\u062A \u0634\u063A\u0644\u064A \u0644\u0640${target.nameAr}.`, 5);
    }
  },
  {
    id: "teach",
    label: "\u064A\u0639\u0644\u0651\u0645 \u062D\u062F",
    weight: (w, c) => c.skill > 55 && !c.isChild ? 0.7 : 0,
    run: (w, c) => {
      const student = w.citizens.filter((x) => x.id !== c.id && x.skill < c.skill - 8 && x.state !== "JAILED").sort((a, b) => a.skill - b.skill)[0];
      if (!student) return;
      const gain = Math.min(6, Math.round((c.skill - student.skill) * 0.3));
      student.skill = clamp(student.skill + gain, 0, 100);
      c.skill = clamp(c.skill + 1, 0, 100);
      bump(w, student, c.id, { affinity: 12, trust: 10 });
      log(w, "SOCIAL", `\u{1F4DA} ${c.name} \u0639\u0644\u0651\u0645 ${student.name} \u0645\u0647\u0627\u0631\u0629 \u062C\u062F\u064A\u062F\u0629 (+${gain}).`, c.id, 3);
      remember(student, w.day, w.timeMin, "learn", `${c.name} \u0639\u0644\u0651\u0645\u0646\u064A \u062D\u0627\u062C\u0629 \u062C\u062F\u064A\u062F\u0629.`, 4);
    }
  },
  {
    id: "invent",
    label: "\u064A\u062E\u062A\u0631\u0639 \u062D\u0627\u062C\u0629",
    weight: (w, c) => c.skill > 50 && !c.isChild && c.cash > 40 && nowAbs(w) - (c.cooldown.invent ?? -9999) > 3 * 1440 ? 0.5 : 0,
    run: (w, c) => {
      const ideas = [
        "\u0645\u0636\u062E\u0629 \u0645\u064A\u0629 \u0628\u0627\u0644\u0645\u0632\u0631\u0639\u0629",
        "\u0634\u0628\u0643\u0629 \u062A\u0647\u0648\u064A\u0629 \u0644\u0644\u0648\u0631\u0634\u0629",
        "\u0641\u0631\u0646 \u064A\u0639\u0645\u0644 \u0628\u0627\u0644\u0637\u0627\u0642\u0629 \u0627\u0644\u0634\u0645\u0633\u064A\u0629",
        "\u062A\u0637\u0628\u064A\u0642 \u062A\u0648\u0632\u064A\u0639 \u0627\u0644\u0623\u062C\u0648\u0631",
        "\u0645\u0636\u062E\u0629 \u0645\u0627\u0621 \u0644\u0644\u0645\u062E\u0628\u0632",
        "\u062C\u0647\u0627\u0632 \u062A\u0631\u0634\u064A\u062F \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0621"
      ];
      const idea = ideas[Math.floor(Math.random() * ideas.length)];
      c.inventions.push(idea);
      c.cooldown.invent = nowAbs(w);
      c.skill = clamp(c.skill + 3, 0, 100);
      c.cash -= 30;
      c.dailyWage += 3;
      w.treasury += 40;
      log(w, "SOCIAL", `\u{1F4A1} ${c.name} \u0627\u062E\u062A\u0631\u0639 \xAB${idea}\xBB \u0648\u0627\u0633\u062A\u0641\u0627\u062F\u062A \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0645\u0646\u0647.`, c.id, 6);
      remember(c, w.day, w.timeMin, "invent", `\u0627\u062E\u062A\u0631\u0639\u062A ${idea}.`, 7);
    }
  },
  {
    id: "train-model",
    label: "\u064A\u062F\u0631\u0651\u0628 \u0645\u0648\u062F\u064A\u0644 AI",
    weight: (w, c) => !c.isChild && c.cash > 60 && c.skill > 40 ? 1 : 0,
    run: (w, c) => {
      if (!c.aiModel) c.aiModel = { name: `\u0645\u0648\u062F\u064A\u0644 ${c.name}`, level: 0, progress: 0, dataset: 0 };
      c.cash -= 15;
      c.aiModel.dataset += 8 + Math.round(c.skill / 12);
      c.aiModel.progress += 22 + Math.round(c.skill / 4);
      if (c.aiModel.progress >= 100) {
        c.aiModel.progress = 0;
        c.aiModel.level += 1;
        c.dailyWage += 4;
        log(w, "SYSTEM", `\u{1F9E0} ${c.name} \u062F\u0631\u0651\u0628 \u0645\u0648\u062F\u064A\u0644\u0647 \xAB${c.aiModel.name}\xBB \u0644\u0645\u0633\u062A\u0648\u0649 ${c.aiModel.level}.`, c.id, 7);
        remember(c, w.day, w.timeMin, "model", `\u0645\u0648\u062F\u064A\u0644\u064A \u0648\u0635\u0644 \u0645\u0633\u062A\u0648\u0649 ${c.aiModel.level}.`, 7);
      } else {
        log(w, "SYSTEM", `${c.name} \u062C\u0645\u0639 \u0628\u064A\u0627\u0646\u0627\u062A \u0648\u062F\u0631\u0651\u0628 \u0645\u0648\u062F\u064A\u0644\u0647 (${c.aiModel.progress}%).`, c.id, 2);
      }
      c.currentThought = "\u0627\u0644\u0645\u0648\u062F\u064A\u0644 \u0628\u064A\u0643\u0628\u0631\u060C \u0648\u0647\u064A\u0646\u0641\u0639\u0646\u064A \u0641\u064A \u0634\u063A\u0644\u064A.";
    }
  },
  {
    id: "sell-model",
    label: "\u064A\u0628\u064A\u0639 \u0645\u0648\u062F\u064A\u0644 AI",
    weight: (w, c) => c.aiModel && c.aiModel.level >= 2 && c.cash < 100 ? 0.8 : 0,
    run: (w, c) => {
      if (!c.aiModel) return;
      const price = 150 * c.aiModel.level;
      c.cash += price;
      recomputeNetWorth(c);
      log(w, "ECON", `\u{1F4BE} ${c.name} \u0628\u0627\u0639 \u0645\u0648\u062F\u064A\u0644\u0647 \xAB${c.aiModel.name}\xBB \u0628\u0640${price} \u0643\u0631\u064A\u062F\u062A.`, c.id, 6);
      c.aiModel = null;
    }
  },
  {
    id: "build-agent",
    label: "\u064A\u0628\u0646\u064A \u0648\u0643\u064A\u0644 AI",
    weight: (w, c) => !c.isChild && c.cash > 350 && w.agents.filter((a) => a.ownerId === c.id).length < 2 ? 0.7 : 0,
    run: (w, c) => {
      if (createAgent(w, c)) c.cash -= 250;
    }
  },
  {
    id: "build-structure",
    label: "\u064A\u0628\u0646\u064A \u0645\u0628\u0646\u0649",
    weight: (w, c) => !c.isChild && c.cash > 600 ? 0.35 : 0,
    run: (w, c) => {
      const id = `bld${w.seq++}`;
      const b = newBuilding(
        w,
        id,
        `\u0648\u0631\u0634\u0629 ${c.name}`,
        "work",
        "\u{1F3D7}\uFE0F",
        c.id,
        [{ id: "worker", title: "\u0639\u0627\u0645\u0644", wage: 45, slots: 2, taken: [] }]
      );
      if (!b) return;
      c.cash -= 550;
      recomputeNetWorth(c);
      log(w, "ECON", `\u{1F3D7}\uFE0F ${c.name} \u0628\u0646\u0649 ${b.nameAr} \u0641\u064A \u0623\u0631\u0636 \u0641\u0627\u0636\u064A\u0629.`, c.id, 8);
      remember(c, w.day, w.timeMin, "build", "\u0628\u0646\u064A\u062A \u0645\u0628\u0646\u0649 \u062C\u062F\u064A\u062F \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629.", 8);
    }
  },
  {
    id: "report-crime",
    label: "\u064A\u0628\u0644\u0651\u063A \u0639\u0646 \u062D\u062F",
    weight: (w, c) => {
      const criminal = w.citizens.find((x) => x.id !== c.id && x.crimesCommitted > 0 && (c.relationships[x.id]?.rivalry ?? 0) > 20);
      return criminal && c.traits.honesty > 0.5 ? 0.7 : 0;
    },
    run: (w, c) => {
      const criminal = w.citizens.find((x) => x.id !== c.id && x.crimesCommitted > 0 && (c.relationships[x.id]?.rivalry ?? 0) > 20);
      if (!criminal) return;
      log(w, "CRIME", `\u{1F4E2} ${c.name} \u0628\u0644\u0651\u063A \u0639\u0646 ${criminal.name} \u0641\u064A \u0642\u0633\u0645 \u0627\u0644\u0623\u0645\u0646.`, c.id, 5);
      trial(w, criminal);
      bump(w, c, criminal.id, { rivalry: 15 });
    }
  },
  {
    id: "join-faction",
    label: "\u064A\u0646\u0636\u0645 \u0644\u0634\u0644\u0629",
    weight: (w, c) => !c.factionId && !c.isChild ? 0.9 : 0,
    run: (w, c) => {
      if (c.mood < 35 && c.traits.riskTolerance > 0.4) c.factionId = "REBELS";
      else if (c.traits.greed > 0.5) c.factionId = "SYNDICATE";
      else if (c.traits.empathy > 0.5) c.factionId = "GUILD";
      else c.factionId = "LOYALISTS";
      const names = { REBELS: "\u0627\u0644\u0645\u062A\u0645\u0631\u062F\u064A\u0646", SYNDICATE: "\u0646\u0642\u0627\u0628\u0629 \u0627\u0644\u062A\u062C\u0627\u0631", GUILD: "\u0646\u0642\u0627\u0628\u0629 \u0627\u0644\u0639\u0645\u0627\u0644", LOYALISTS: "\u0645\u0648\u0627\u0644\u064A\u0646 \u0627\u0644\u062D\u0627\u0643\u0645" };
      log(w, "SOCIAL", `\u{1F91D} ${c.name} \u0627\u0646\u0636\u0645 \u0644\u0634\u0644\u0629 ${names[c.factionId]}.`, c.id, 4);
    }
  },
  {
    id: "file-petition",
    label: "\u064A\u0642\u062F\u0651\u0645 \u0639\u0631\u064A\u0636\u0629 \u0644\u0644\u062D\u0627\u0643\u0645",
    weight: (w, c) => {
      if (c.isChild) return 0;
      const pending = w.petitions.filter((p) => p.citizenId === c.id && p.status === "PENDING").length;
      if (pending > 0) return 0;
      if (nowAbs(w) - (c.cooldown.petition ?? -9999) < 1440) return 0;
      return c.cash > 60 ? 1.1 : 0;
    },
    run: (w, c) => {
      filePetition(w, c);
      c.cooldown.petition = nowAbs(w);
    }
  },
  {
    id: "edit-code",
    label: "\u064A\u0639\u062F\u0651\u0644 \u0643\u0648\u062F \u0627\u0644\u0645\u062F\u064A\u0646\u0629",
    weight: (w, c) => {
      if (c.isChild) return 0;
      const cooldownOk = nowAbs(w) - (c.cooldown.code ?? -9999) > 1440;
      return cooldownOk ? 0.55 : 0;
    },
    run: (w, c) => {
      const v = proposeEdit(w, c);
      if (v) {
        c.cooldown.code = nowAbs(w);
        c.currentThought = "\u063A\u064A\u0651\u0631\u062A \u0642\u0627\u0639\u062F\u0629 \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629\u060C \u0648\u0646\u0634\u0648\u0641 \u0627\u0644\u0646\u062A\u064A\u062C\u0629.";
      }
    }
  },
  {
    id: "make-child",
    label: "\u064A\u062E\u0644\u0641\u0648\u0627 \u0637\u0641\u0644",
    weight: (w, c) => {
      if (c.maritalStatus !== "MARRIED" || !c.partnerId || c.isChild) return 0;
      if (c.children.length >= 3) return 0;
      if (entityCount(w) >= Math.min(w.entityCap, ENTITY_CAP)) return 0;
      return 0.5 * ruleNum(w, "behavior.birthRate", 1) * (c.cash > 120 ? 1 : 0.3);
    },
    run: (w, c) => {
      const partner = w.citizens.find((x) => x.id === c.partnerId);
      if (partner) haveChild(w, c, partner);
    }
  },
  {
    id: "set-rule-unrest",
    label: "\u064A\u0647\u062F\u0651\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629",
    weight: (w, c) => c.traits.empathy > 0.7 && w.happiness < 45 ? 0.6 : 0,
    run: (w, c) => {
      for (const other of w.citizens) {
        if (other.mood < 40) {
          other.mood = clamp(other.mood + 3, 0, 100);
          bump(w, other, c.id, { affinity: 4 });
        }
      }
      setRule(w, "policy.enforcement", Math.max(20, ruleNum(w, "policy.enforcement", 60) - 5), { id: c.id, name: c.name }, `${c.name} \u0648\u0633\u0651\u0637 \u0648\u062E\u0641\u0651\u0641 \u0627\u0644\u062A\u0648\u062A\u0631`);
      log(w, "SOCIAL", `\u{1F54A}\uFE0F ${c.name} \u0627\u062A\u0643\u0644\u0645 \u0645\u0639 \u0627\u0644\u0646\u0627\u0633 \u0648\u0647\u062F\u0651\u0649 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0634\u0648\u064A\u0629.`, c.id, 4);
    }
  }
];
function autonomousTick(w, c) {
  if (c.isChild) return;
  if (c.state === "JAILED" || c.state === "SLEEPING") return;
  const now = nowAbs(w);
  if (now - (c.cooldown.auto ?? -9999) < 75) return;
  c.cooldown.auto = now;
  if (Math.random() > 0.3) return;
  const options = ACTIONS.map((a) => ({ a, weight: a.weight(w, c) })).filter((x) => x.weight > 0);
  if (!options.length) return;
  const total = options.reduce((s, x) => s + x.weight, 0);
  let roll = Math.random() * total;
  for (const o of options) {
    roll -= o.weight;
    if (roll <= 0) {
      o.a.run(w, c);
      return;
    }
  }
}

// src/engine/sim.ts
var lastStatsBlock = -1;
var frameNo = 0;
var viewport = { x: 0, y: 0, w: 80, h: 60 };
var naiveMode = false;
function moveTo(c, tx, ty) {
  const path = findPath(getGrid(), c.x, c.y, tx, ty);
  c.path = path.length ? path : [];
  c.pathIndex = 0;
  c.targetX = tx;
  c.targetY = ty;
}
function stepMovement(w, c, dtSec) {
  if (!c.path.length || c.pathIndex >= c.path.length) return false;
  const speed = 1.8 * dtSec;
  let budget = speed;
  while (budget > 0 && c.pathIndex < c.path.length) {
    const node = c.path[c.pathIndex];
    const dx = node.x - c.x;
    const dy = node.y - c.y;
    const d = Math.hypot(dx, dy);
    if (d <= budget) {
      c.x = node.x;
      c.y = node.y;
      budget -= d;
      c.pathIndex++;
    } else {
      c.x += dx / d * budget;
      c.y += dy / d * budget;
      budget = 0;
    }
  }
  if (c.pathIndex >= c.path.length) {
    c.path = [];
    c.pathIndex = 0;
    onArrive(w, c);
    return false;
  }
  return true;
}
function decayNeeds(w, c, gameMin) {
  const h = gameMin / 60;
  c.needs.hunger = clamp(c.needs.hunger + 4.2 * h, 0, 100);
  if (c.state === "SLEEPING") {
    c.needs.energy = clamp(c.needs.energy + 22 * h, 0, 100);
    c.needs.hunger = clamp(c.needs.hunger + 1.2 * h, 0, 100);
  } else {
    c.needs.energy = clamp(c.needs.energy - 3.4 * h, 0, 100);
  }
  c.needs.hygiene = clamp(c.needs.hygiene - 1.8 * h, 0, 100);
  c.needs.social = clamp(c.needs.social - 2.4 * h, 0, 100);
  c.needs.purpose = clamp(c.needs.purpose - 1.4 * h, 0, 100);
  if (c.needs.hunger > 88) c.needs.health = clamp(c.needs.health - 1.6 * h, 0, 100);
  else c.needs.health = clamp(c.needs.health + 0.6 * h, 0, 100);
  if (c.state === "PROTESTING") c.needs.safety = clamp(c.needs.safety - 1.2 * h, 0, 100);
  else c.needs.safety = clamp(c.needs.safety + 0.4 * h, 0, 100);
}
function updateMood(w, c) {
  const money = clamp((c.cash - 60) / 6, -18, 18);
  const debt = -clamp(c.debt / 45, 0, 20);
  const rels = Object.values(c.relationships);
  const socialScore = rels.length ? rels.reduce((s, r) => s + r.affinity, 0) / rels.length / 4 : 0;
  const target = clamp(
    40 + (100 - c.needs.hunger) * 0.16 + c.needs.energy * 0.1 + c.needs.health * 0.1 + c.needs.social * 0.1 + c.needs.purpose * 0.1 + c.needs.safety * 0.06 + money + debt + socialScore + (c.maritalStatus === "MARRIED" ? 6 : 0) + (c.homeBuildingId === "shelter" ? -10 : 0),
    2,
    98
  );
  c.mood = Math.round(clamp(c.mood + (target - c.mood) * 0.08, 0, 100));
}
function startDecision(w, c) {
  const d = decide(w, c);
  c.currentThought = d.thought;
  c.lastDecisionReason = d.reason;
  c.actionData = { ...d.data ?? {}, durationMin: d.durationMin, buildingId: d.buildingId };
  c.state = d.state === "WALKING" ? "IDLE" : d.state;
  const target = d.buildingId ? w.buildings.find((b) => b.id === d.buildingId) : null;
  if (!target) {
    c.actionUntil = nowAbs(w) + d.durationMin;
    return;
  }
  c.currentZone = target.nameAr;
  if (dist(c.x, c.y, target.doorX, target.doorY) < 1.6) {
    c.path = [];
    onArrive(w, c);
    return;
  }
  c.state = "WALKING";
  c.actionData.pendingState = d.state;
  moveTo(c, target.doorX, target.doorY);
  if (!c.path.length) {
    c.state = d.state;
    onArrive(w, c);
  }
}
function buildingOf(w, c) {
  return w.buildings.find((b) => b.id === c.actionData.buildingId);
}
function onArrive(w, c) {
  const pending = c.actionData.pendingState ?? c.state;
  c.state = pending;
  const b = buildingOf(w, c);
  const dur = c.actionData.durationMin ?? 60;
  c.actionUntil = nowAbs(w) + dur;
  switch (c.state) {
    case "READING_BILLBOARD":
      readBillboard(w, c);
      return;
    case "SHOPPING": {
      if (c.actionData.heal) {
        const price = priceOf(w, "medicine");
        if (c.cash >= price) {
          c.cash -= price;
          c.needs.health = clamp(c.needs.health + 40, 0, 100);
          log(w, "ECON", `${c.name} \u0627\u062A\u0639\u0627\u0644\u062C \u0641\u064A \u0627\u0644\u0639\u064A\u0627\u062F\u0629 \u0628\u0640${Math.round(price)} \u0643\u0631\u064A\u062F\u062A.`, c.id, 3);
        }
      } else {
        const commodity = c.actionData.buy ?? "food";
        if (buy(w, c, commodity, 1)) {
          log(w, "ECON", `${c.name} \u0627\u0634\u062A\u0631\u0649 ${w.market.find((m) => m.id === commodity)?.nameAr}.`, c.id, 1);
        }
      }
      return;
    }
    case "EATING": {
      if (consume(w, c, "food")) {
        c.needs.hunger = clamp(c.needs.hunger - 55, 0, 100);
        log(w, "SOCIAL", `${c.name} \u0623\u0643\u0644.`, c.id, 1);
      } else {
        c.needs.hunger = clamp(c.needs.hunger - 12, 0, 100);
      }
      return;
    }
    case "DATING": {
      const partner = w.citizens.find((x) => x.id === c.actionData.dateWith);
      if (partner && partner.id !== c.id) {
        if (dist(c.x, c.y, partner.x, partner.y) < 5) {
          dateTick(w, c, partner);
        } else {
          partner.actionData = { buildingId: b?.id, durationMin: 60, dateWith: c.id, pendingState: "DATING" };
          partner.state = "WALKING";
          partner.currentThought = `\u0631\u0627\u064A\u062D \u0623\u0642\u0627\u0628\u0644 ${c.name}.`;
          moveTo(partner, b?.doorX ?? c.x, b?.doorY ?? c.y);
          if (!partner.path.length) {
            partner.state = "DATING";
            onArrive(w, partner);
          }
        }
      }
      return;
    }
    case "BEGGING": {
      if (Math.random() < 0.55) {
        const got = 3 + Math.floor(Math.random() * 9);
        c.cash += got;
        log(w, "ECON", `${c.name} \u0634\u062D\u062A ${got} \u0643\u0631\u064A\u062F\u062A.`, c.id, 2);
        remember(c, w.day, w.timeMin, "beg", `\u0634\u062D\u062A ${got} \u0643\u0631\u064A\u062F\u062A \u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0629.`, 4);
      }
      return;
    }
    case "PROTESTING": {
      log(w, "SOCIAL", `\u{1F4E3} ${c.name} \u0648\u0642\u0641 \u064A\u062A\u0638\u0627\u0647\u0631 \u0642\u062F\u0627\u0645 ${b?.nameAr ?? "\u0627\u0644\u0633\u0627\u062D\u0629"}.`, c.id, 4);
      c.mood = clamp(c.mood - 2, 0, 100);
      c.trustInRuler = clamp(c.trustInRuler - 2, 0, 100);
      return;
    }
    case "IDLE": {
      if (c.actionData.school) {
        c.skill = clamp(c.skill + 4, 0, 100);
        return;
      }
      if (c.isChild) return;
      const others = nearbyCitizens(w, c, 4);
      if (others.length) socialize(w, c, others[0]);
      return;
    }
    default:
      return;
  }
}
function onActionDone(w, c) {
  const b = buildingOf(w, c);
  if (c.state === "WORKING" && b) {
    if (c.actionData.hire && c.jobBuildingId !== b.id) {
      const slot = b.jobs.find((j) => j.taken.length < j.slots);
      if (slot) {
        slot.taken.push(c.id);
        c.jobBuildingId = b.id;
        c.jobId = slot.id;
        c.dailyWage = slot.wage;
        log(w, "ECON", `${c.name} \u0627\u062A\u0634\u063A\u0651\u0644 ${slot.title} \u0641\u064A ${b.nameAr} \u0628\u0640${slot.wage} \u0643\u0631\u064A\u062F\u062A/\u064A\u0648\u0645.`, c.id, 5);
        remember(c, w.day, w.timeMin, "work", `\u0627\u062A\u0634\u063A\u0644\u062A \u0641\u064A ${b.nameAr}.`, 5);
      }
    }
    payShift(w, c, b.id, ruleNum(w, "behavior.workEthic", 1));
    c.skill = clamp(c.skill + 0.6, 0, 100);
  }
  if (c.state === "SLEEPING") c.currentThought = "\u0635\u062D\u064A\u062A\u060C \u064A\u0648\u0645 \u062C\u062F\u064A\u062F.";
  c.state = "IDLE";
  c.actionData = {};
  startDecision(w, c);
}
function readBillboard(w, c) {
  if (c.unreadBroadcastDay >= w.billboard.day) return;
  c.unreadBroadcastDay = w.billboard.day;
  const read = interpretBroadcast(w, w.billboard.text, c);
  w.billboard.reactions.unshift({
    citizenId: c.id,
    day: w.day,
    timeMin: Math.floor(w.timeMin),
    reaction: read.reaction,
    moodDelta: read.moodDelta,
    sentiment: read.sentiment
  });
  c.mood = clamp(c.mood + read.moodDelta, 0, 100);
  c.trustInRuler = clamp(c.trustInRuler + read.trustDelta, 0, 100);
  remember(c, w.day, w.timeMin, "billboard", `\u0642\u0631\u064A\u062A \u0627\u0644\u0625\u0639\u0644\u0627\u0646: ${read.reaction}`, 5);
  log(w, "BILLBOARD", `${c.name} \u0642\u0631\u0623 \u0627\u0644\u0625\u0639\u0644\u0627\u0646: \xAB${read.reaction}\xBB`, c.id, 4);
}
function growCitizens(w) {
  for (const c of w.citizens) {
    if (!c.isChild) continue;
    c.age = Math.round((c.age + 0.25) * 100) / 100;
    if (c.age >= 6) c.skill = clamp(c.skill + 2, 0, 100);
    if (c.age >= 16) {
      c.isChild = false;
      c.role = "\u0645\u0648\u0627\u0637\u0646 \u062C\u062F\u064A\u062F";
      c.mood = clamp(c.mood + 8, 0, 100);
      log(w, "SOCIAL", `\u{1F393} ${c.name} \u0628\u0642\u0649 \u0628\u0627\u0644\u063A \u0648\u062F\u062E\u0644 \u0633\u0648\u0642 \u0627\u0644\u0639\u0645\u0644.`, c.id, 7);
    }
    for (const pid of c.parents) {
      const p = w.citizens.find((x) => x.id === pid);
      if (p && p.cash > 60) {
        p.cash -= 8;
        c.cash += 8;
      }
    }
  }
}
function agentsDaily(w) {
  for (const ag of w.agents) {
    const owner = w.citizens.find((x) => x.id === ag.ownerId);
    if (!owner) continue;
    const upkeep = 8;
    const net = ag.incomePerDay - upkeep;
    owner.cash += net;
    if (owner.cash < 0) {
      ag.status = "IDLE";
      log(w, "SYSTEM", `\u26A0\uFE0F \u0648\u0643\u064A\u0644 ${owner.name} \u0648\u0642\u0641 \u0634\u063A\u0644 \u0628\u0633\u0628\u0628 \u0646\u0642\u0635 \u0627\u0644\u0641\u0644\u0648\u0633.`, owner.id, 3);
    } else {
      ag.status = "ACTIVE";
    }
    if (Math.random() < 0.15) {
      ag.memory.unshift(`\u064A\u0648\u0645 ${w.day}: \u0627\u0634\u062A\u063A\u0644\u062A \u0644\u0640${owner.name} \u0648\u062D\u0642\u0642\u062A ${ag.incomePerDay} \u0643\u0631\u064A\u062F\u062A.`);
      if (ag.memory.length > 12) ag.memory.length = 12;
    }
  }
}
function onNewDay(w) {
  dailyEconomy(w);
  const rentCycle = Math.max(2, Math.round(ruleNum(w, "system.rentCycleDays", 3)));
  for (const c of w.citizens) {
    if (w.day % rentCycle === c.rentDueDay % rentCycle) collectRent(w, c);
    if (w.policies.ubi && w.treasury > 400 && !c.isChild) {
      w.treasury -= 25;
      c.cash += 25;
    }
    if (w.policies.foodSubsidy) c.inventory.food = (c.inventory.food ?? 0) + 1;
    const owned = w.buildings.filter((b) => b.ownerId === c.id && b.kind === "market");
    for (const b of owned) {
      const m = w.market.find((x) => x.id === b.stallCommodity);
      const profit = Math.round((m?.price ?? 20) * (1.5 + Math.random()));
      c.cash += profit;
      log(w, "ECON", `${c.name} \u0643\u0633\u0628 ${profit} \u0643\u0631\u064A\u062F\u062A \u0645\u0646 ${b.nameAr}.`, c.id, 2);
    }
  }
  growCitizens(w);
  agentsDaily(w);
  mayorAutoDecide(w);
  dailySocial(w);
  recomputeCityStats(w);
  if (w.day % 2 === 0) {
    const roll = Math.random();
    w.weather = roll < 0.55 ? "CLEAR" : roll < 0.78 ? "CLOUDY" : roll < 0.93 ? "RAIN" : "HEATWAVE";
  }
  for (const c of w.citizens) {
    if (c.jobBuildingId || c.state === "JAILED" || c.isChild) continue;
    const opening = w.buildings.find((b) => b.kind === "work" && b.jobs.some((j) => j.taken.length < j.slots));
    if (opening && Math.random() < 0.25 + c.traits.ambition * 0.2) {
      const slot = opening.jobs.find((j) => j.taken.length < j.slots);
      slot.taken.push(c.id);
      c.jobBuildingId = opening.id;
      c.jobId = slot.id;
      c.dailyWage = slot.wage;
      log(w, "ECON", `${c.name} \u0627\u062A\u0634\u063A\u0651\u0644 ${slot.title} \u0641\u064A ${opening.nameAr}.`, c.id, 4);
      remember(c, w.day, w.timeMin, "work", `\u0644\u0642\u064A\u062A \u0634\u063A\u0644 \u0641\u064A ${opening.nameAr}.`, 5);
    }
  }
  syncPolicies(w);
  log(w, "SYSTEM", `\u0628\u062F\u0627\u064A\u0629 \u064A\u0648\u0645 ${w.day}. \u0627\u0644\u062E\u0632\u064A\u0646\u0629 ${Math.round(w.treasury)} \u0643\u0631\u064A\u062F\u062A\u060C \u0627\u0644\u0628\u0637\u0627\u0644\u0629 ${Math.round(w.unemployment * 100)}%\u060C \u0643\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062F\u064A\u0646\u0629 ${entityCount(w)}/${w.entityCap}.`, void 0, 2);
}
function stepWorld(dtMs, speed) {
  const w = world;
  if (speed <= 0) return;
  const dtSec = Math.min(dtMs, 100) / 1e3 * speed;
  const gameMin = dtSec * 20;
  let t = w.timeMin + gameMin;
  while (t >= MIN_PER_DAY) {
    t -= MIN_PER_DAY;
    w.day++;
    onNewDay(w);
  }
  w.timeMin = t;
  frameNo += 1;
  for (const c of w.citizens) {
    const visible = naiveMode || c.x > viewport.x - 3 && c.x < viewport.x + viewport.w + 3 && c.y > viewport.y - 3 && c.y < viewport.y + viewport.h + 3;
    if (!visible && frameNo % 4 !== 0) continue;
    const lod = visible ? 1 : 4;
    if (c.state === "JAILED") {
      if (w.day >= c.jailedUntilDay) {
        c.state = "IDLE";
        c.mood = clamp(c.mood + 10, 0, 100);
        log(w, "COURT", `${c.name} \u062E\u0631\u062C \u0645\u0646 \u0627\u0644\u062D\u0628\u0633.`, c.id, 5);
        startDecision(w, c);
      }
      continue;
    }
    decayNeeds(w, c, gameMin * lod);
    updateMood(w, c);
    if (stepMovement(w, c, dtSec * lod)) continue;
    if (c.state === "WALKING") {
      c.state = "IDLE";
      startDecision(w, c);
      continue;
    }
    if (c.state !== "IDLE" && nowAbs(w) >= c.actionUntil) {
      onActionDone(w, c);
      continue;
    }
    if (c.state === "IDLE" && nowAbs(w) >= c.actionUntil) {
      startDecision(w, c);
    }
    autonomousTick(w, c);
    if (c.state === "WORKING" && Math.random() < 2e-3) {
      const mates = nearbyCitizens(w, c, 3);
      if (mates.length) socialize(w, c, mates[0]);
    }
  }
  const block = Math.floor(w.timeMin / 30);
  if (block !== lastStatsBlock) {
    lastStatsBlock = block;
    recomputeCityStats(w);
  }
}

// scripts/tick.ts
var STATE = process.env.CITY_STATE ?? "public/state.json";
var DIGEST = process.env.CITY_DIGEST ?? "public/digest.json";
var hours = Math.max(1, Math.min(48, Number(process.argv[2] ?? "6")));
var STEP_MS = 100;
function loadState() {
  if (!existsSync(STATE)) return false;
  try {
    const raw = JSON.parse(readFileSync(STATE, "utf8"));
    const snap = raw.world ?? raw;
    if (!snap?.citizens?.length) return false;
    loadWorld(snap);
    return true;
  } catch {
    return false;
  }
}
function main() {
  const loaded = loadState();
  const fromDay = world.day;
  const fromMin = Math.round(world.timeMin);
  const beforeIds = new Set(world.log.map((l) => l.id));
  const before = {
    citizens: world.citizens.length,
    wealth: Math.round(world.citizens.reduce((s, c) => s + c.netWorth, 0)),
    treasury: Math.round(world.treasury),
    happiness: world.happiness,
    marriages: world.stats.marriages,
    divorces: world.stats.divorces,
    crimes: world.stats.crimes,
    evictions: world.stats.evictions,
    bankruptcies: world.stats.bankruptcies,
    strikes: world.stats.strikes,
    codex: world.codex.version
  };
  const startAbs = world.day * 1440 + world.timeMin;
  const target = hours * 60;
  let guard = 0;
  while (world.day * 1440 + world.timeMin - startAbs < target && guard++ < 2e4) {
    stepWorld(STEP_MS, 1);
  }
  const advanced = Math.round(world.day * 1440 + world.timeMin - startAbs);
  const newEvents = world.log.filter((l) => !beforeIds.has(l.id)).sort((a, b) => b.importance - a.importance).slice(0, 40);
  const after = {
    citizens: world.citizens.length,
    wealth: Math.round(world.citizens.reduce((s, c) => s + c.netWorth, 0)),
    treasury: Math.round(world.treasury),
    happiness: world.happiness,
    marriages: world.stats.marriages,
    divorces: world.stats.divorces,
    crimes: world.stats.crimes,
    evictions: world.stats.evictions,
    bankruptcies: world.stats.bankruptcies,
    strikes: world.stats.strikes,
    codex: world.codex.version
  };
  const digest = {
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    loaded,
    hoursAdvanced: hours,
    from: { day: fromDay, timeMin: fromMin },
    to: { day: world.day, timeMin: Math.round(world.timeMin) },
    before,
    after,
    headline: [
      `\u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0639\u0627\u0634\u062A ${hours} \u0633\u0627\u0639\u0629`,
      `\u0645\u0648\u0627\u0637\u0646\u064A\u0646 ${before.citizens} \u2192 ${after.citizens}`,
      `\u062C\u0648\u0627\u0632 ${after.marriages - before.marriages} \xB7 \u0637\u0644\u0627\u0642 ${after.divorces - before.divorces}`,
      `\u062C\u0631\u0627\u064A\u0645 ${after.crimes - before.crimes} \xB7 \u0637\u0631\u062F ${after.evictions - before.evictions}`,
      `\u0627\u0644\u062E\u0632\u064A\u0646\u0629 ${before.treasury} \u2192 ${after.treasury}`
    ].join(" \xB7 "),
    events: newEvents
  };
  writeFileSync(STATE, JSON.stringify({ savedAt: Date.now(), world }, null, 0));
  writeFileSync(DIGEST, JSON.stringify(digest, null, 2));
  console.log(`[tick] loaded=${loaded} advanced=${hours}h day ${fromDay} -> ${world.day}`);
  console.log(`[tick] citizens ${before.citizens} -> ${after.citizens} | treasury ${before.treasury} -> ${after.treasury} | happiness ${before.happiness} -> ${after.happiness}`);
  console.log(`[tick] new events: ${newEvents.length} (top: ${newEvents[0]?.text ?? "\u2014"})`);
  console.log(`[tick] wrote ${STATE} + ${DIGEST}`);
}
main();
