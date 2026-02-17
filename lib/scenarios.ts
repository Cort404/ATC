import { Scenario } from "@/types";

export const scenarios: Scenario[] = [
  // ─────────────────────────────────────────────────
  // 1. CLEARANCE DELIVERY — IFR clearance readback
  // ─────────────────────────────────────────────────
  {
    id: "clearance-001",
    title: "IFR Clearance Readback",
    category: "clearance",
    difficulty: "intermediate",
    callsign: "N12345",
    tags: ["IFR", "CRAFT", "Clearance Delivery"],
    context:
      "You are N12345, a Cessna 172, at KMDW (Chicago Midway). You have filed an IFR flight plan to KORD. Clearance Delivery is about to read your full IFR clearance. Listen carefully and read back using the CRAFT format: Clearance limit, Route, Altitude, Frequency (departure), Transponder (squawk).",
    atcScript:
      "November One Two Three Four Five, Chicago Midway Clearance, cleared to Chicago O'Hare via the Midway One departure, then as filed. Climb and maintain three thousand, expect six thousand ten minutes after departure. Departure frequency one two three point niner. Squawk four four five six.",
    expectedResponse:
      "Cleared to O'Hare via the Midway One departure, then as filed. Climb and maintain three thousand, expect six thousand ten minutes after departure. Departure one two three point niner. Squawk four four five six. November One Two Three Four Five.",
    gradingCriteria: [
      {
        id: "callsign",
        label: "Callsign",
        description: "Includes own callsign at the end of readback.",
        maxPoints: 10,
      },
      {
        id: "clearance-limit",
        label: "Clearance Limit (C)",
        description: "Read back the destination — Chicago O'Hare.",
        maxPoints: 10,
      },
      {
        id: "route",
        label: "Route (R)",
        description:
          "Read back the departure procedure and 'then as filed'.",
        maxPoints: 20,
      },
      {
        id: "altitude",
        label: "Altitude (A)",
        description:
          "Read back initial altitude (3,000) and expect altitude (6,000 in 10 minutes).",
        maxPoints: 20,
        isCritical: true,
      },
      {
        id: "frequency",
        label: "Frequency (F)",
        description: "Read back departure frequency — 123.9.",
        maxPoints: 20,
        isCritical: true,
      },
      {
        id: "transponder",
        label: "Transponder (T)",
        description: "Read back squawk code — 4456.",
        maxPoints: 20,
        isCritical: true,
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // 2. GROUND — Taxi instructions readback
  // ─────────────────────────────────────────────────
  {
    id: "ground-001",
    title: "Ground Taxi Instructions",
    category: "ground",
    difficulty: "beginner",
    callsign: "N5678A",
    tags: ["Ground", "Taxi", "Readback"],
    context:
      "You are N5678A, a Piper Cherokee, on the ramp at KSNA (John Wayne Airport). You are ready to taxi for departure. Ground control has cleared you to taxi. Listen to the taxi instructions and read back the runway and taxi route.",
    atcScript:
      "November Five Six Seven Eight Alpha, Santa Ana Ground, runway two zero right, taxi via Alpha, Bravo. Hold short of runway two zero left.",
    expectedResponse:
      "Runway two zero right, taxi via Alpha, Bravo. Hold short of runway two zero left. November Five Six Seven Eight Alpha.",
    gradingCriteria: [
      {
        id: "callsign",
        label: "Callsign",
        description: "Includes own callsign.",
        maxPoints: 10,
      },
      {
        id: "runway",
        label: "Runway",
        description: "Correctly reads back runway 20R.",
        maxPoints: 30,
        isCritical: true,
      },
      {
        id: "taxi-route",
        label: "Taxi Route",
        description: "Reads back taxiways Alpha and Bravo.",
        maxPoints: 30,
      },
      {
        id: "hold-short",
        label: "Hold Short Instruction",
        description: "Reads back hold short of runway 20L.",
        maxPoints: 30,
        isCritical: true,
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // 3. TOWER — Takeoff clearance readback
  // ─────────────────────────────────────────────────
  {
    id: "tower-001",
    title: "Takeoff Clearance",
    category: "tower",
    difficulty: "beginner",
    callsign: "N8899B",
    tags: ["Tower", "Takeoff", "Departure"],
    context:
      "You are N8899B, a Cessna 182, holding short of runway 28L at KLAX (Los Angeles International). Tower has just cleared you for takeoff with a departure heading. Listen and read back the runway and heading.",
    atcScript:
      "November Eight Eight Niner Niner Bravo, Los Angeles Tower, runway two eight left, cleared for takeoff, fly heading two seven zero.",
    expectedResponse:
      "Runway two eight left, cleared for takeoff, heading two seven zero. November Eight Eight Niner Niner Bravo.",
    gradingCriteria: [
      {
        id: "callsign",
        label: "Callsign",
        description: "Includes own callsign.",
        maxPoints: 10,
      },
      {
        id: "runway",
        label: "Runway",
        description: "Correctly reads back runway 28L.",
        maxPoints: 30,
        isCritical: true,
      },
      {
        id: "takeoff-clearance",
        label: "Cleared for Takeoff",
        description: "Reads back 'cleared for takeoff'.",
        maxPoints: 30,
        isCritical: true,
      },
      {
        id: "heading",
        label: "Departure Heading",
        description: "Reads back heading 270.",
        maxPoints: 30,
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // 4. APPROACH — Frequency change / handoff
  // ─────────────────────────────────────────────────
  {
    id: "approach-001",
    title: "Frequency Change Handoff",
    category: "approach",
    difficulty: "beginner",
    callsign: "N3421C",
    tags: ["Approach", "Frequency", "Handoff"],
    context:
      "You are N3421C, a Piper Archer, inbound to KBUR (Burbank Airport). SoCal Approach is handing you off to Burbank Tower. Listen to the frequency change and read it back.",
    atcScript:
      "November Three Four Two One Charlie, contact Burbank Tower one one eight point seven, good day.",
    expectedResponse:
      "One one eight point seven, November Three Four Two One Charlie, good day.",
    gradingCriteria: [
      {
        id: "callsign",
        label: "Callsign",
        description: "Includes own callsign.",
        maxPoints: 20,
      },
      {
        id: "frequency",
        label: "Frequency",
        description: "Correctly reads back 118.7.",
        maxPoints: 60,
        isCritical: true,
      },
      {
        id: "good-day",
        label: "Good Day",
        description: "Says 'good day' to acknowledge the handoff.",
        maxPoints: 20,
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // 5. ATIS — Initial contact with current ATIS info
  // ─────────────────────────────────────────────────
  {
    id: "atis-001",
    title: "ATIS Acknowledgment — Initial Ground Contact",
    category: "atis",
    difficulty: "beginner",
    callsign: "N7654D",
    tags: ["ATIS", "Ground", "Initial Contact"],
    context:
      "You are N7654D, a Cessna 172, parked at KSFO (San Francisco International). You have already listened to the ATIS, which is Information Kilo. You are now contacting Ground Control for the first time to request taxi for VFR departure. State your aircraft type, location, request, and that you have ATIS Information Kilo.",
    atcScript:
      "San Francisco Ground, this is your first contact. State your callsign, aircraft type, location, intentions, and current ATIS information.",
    expectedResponse:
      "San Francisco Ground, Cessna N7654D, at the general aviation ramp, VFR departure to the north, request taxi, information Kilo.",
    gradingCriteria: [
      {
        id: "callsign",
        label: "Callsign",
        description: "States own callsign (N7654D).",
        maxPoints: 15,
      },
      {
        id: "facility",
        label: "Facility Called",
        description: "Addresses 'San Francisco Ground'.",
        maxPoints: 15,
      },
      {
        id: "aircraft-type",
        label: "Aircraft Type",
        description: "States aircraft type (Cessna 172 or just Cessna).",
        maxPoints: 15,
      },
      {
        id: "request",
        label: "Request / Intentions",
        description: "States VFR departure and requests taxi.",
        maxPoints: 25,
      },
      {
        id: "atis",
        label: "ATIS Information",
        description: "States 'information Kilo' to confirm ATIS received.",
        maxPoints: 30,
        isCritical: false,
      },
    ],
  },
];

export function getScenarioById(id: string): Scenario | undefined {
  return scenarios.find((s) => s.id === id);
}
