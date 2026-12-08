export const FRAME_SIZES = [
  // Alpha — universal (road, MTB, gravel)
  "XS", "S", "M", "L", "XL", "XXL",
  // Numeric cm — road/gravel
  "44", "46", "47", "48", "49", "50",
  "51", "52", "53", "54", "55", "56",
  "57", "58", "60", "62",
  // Numeric inches — MTB legacy
  '13"', '15"', '17"', '19"', '21"',
] as const;

export type FrameSize = (typeof FRAME_SIZES)[number] | "outro";
