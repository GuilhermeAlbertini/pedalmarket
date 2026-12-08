export const GROUPSET_GROUPS = [
  {
    brand: "Shimano",
    options: [
      "Shimano Dura-Ace 9200 (Di2)",
      "Shimano Dura-Ace 9100 (Mecânico)",
      "Shimano Ultegra R8100 (Di2)",
      "Shimano Ultegra R8000 (Mecânico)",
      "Shimano 105 R7100 (Di2)",
      "Shimano 105 R7000 (Mecânico)",
      "Shimano GRX 820 (Di2)",
      "Shimano GRX 810 (Mecânico)",
      "Shimano GRX 600",
      "Shimano Tiagra",
      "Shimano Sora",
      "Shimano Claris",
      "Shimano Tourney",
      "Shimano XTR M9100",
      "Shimano XT M8100",
      "Shimano SLX M7100",
      "Shimano Deore M6100",
      "Shimano Cues",
    ],
  },
  {
    brand: "SRAM",
    options: [
      "SRAM Red eTap AXS",
      "SRAM Red Mecânico",
      "SRAM Force eTap AXS",
      "SRAM Force Mecânico",
      "SRAM Rival eTap AXS",
      "SRAM Rival Mecânico",
      "SRAM Apex",
      "SRAM XX SL Eagle",
      "SRAM X0 Eagle",
      "SRAM XX Eagle",
      "SRAM X1 Eagle",
      "SRAM GX Eagle",
      "SRAM NX Eagle",
      "SRAM SX Eagle",
    ],
  },
  {
    brand: "Campagnolo",
    options: [
      "Campagnolo Super Record EPS",
      "Campagnolo Super Record Mecânico",
      "Campagnolo Record EPS",
      "Campagnolo Record Mecânico",
      "Campagnolo Chorus",
      "Campagnolo Potenza",
      "Campagnolo Centaur",
    ],
  },
  {
    brand: "MicroSHIFT",
    options: [
      "MicroSHIFT Advent X",
      "MicroSHIFT Sword",
      "MicroSHIFT R10",
    ],
  },
] as const;

export type GroupsetOption =
  (typeof GROUPSET_GROUPS)[number]["options"][number] | "outro";
