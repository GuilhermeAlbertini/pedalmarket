import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import React from "react";

export const runtime = "edge";

const NAVY = "#1E3A5F";
const ORANGE = "#F97316";

type Params = { size: string };

function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max);
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<Params> },
) {
  const { size } = await params;

  const isMaskable = size === "maskable";
  const dimension = isMaskable ? 512 : clamp(Number(size), 16, 1024);

  if (!isMaskable && isNaN(Number(size))) {
    return new Response("Not found", { status: 404 });
  }

  // For maskable icons, add safe-zone padding (~10% on each side)
  const padding = isMaskable ? Math.round(dimension * 0.1) : 0;
  const innerSize = dimension - padding * 2;
  const fontSize = Math.round(innerSize * 0.6);
  const borderRadius = isMaskable ? 0 : Math.round(dimension * 0.2);

  const element = React.createElement(
    "div",
    {
      style: {
        width: dimension,
        height: dimension,
        background: NAVY,
        borderRadius,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding,
      },
    },
    React.createElement(
      "span",
      {
        style: {
          color: ORANGE,
          fontSize,
          fontWeight: 900,
          lineHeight: 1,
        },
      },
      "P",
    ),
  );

  return new ImageResponse(element, { width: dimension, height: dimension });
}
