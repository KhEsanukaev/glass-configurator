import React, { useEffect, useRef } from "react";

const DPI = 96;
const mmToPx = (mm) => (mm / 25.4) * DPI;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function Drawing({
  width = 900,
  height = 2100,
  depth = 900,
  holes = [],
  productType,
  doorType,
  doorSize = 800,
  openingSide,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const pixelRatio = window.devicePixelRatio || 1;
    const logicalWidth = 900;
    const logicalHeight = productType === "shower" ? 500 : 360;

    canvas.width = logicalWidth * pixelRatio;
    canvas.height = logicalHeight * pixelRatio;
    canvas.style.width = `${logicalWidth}px`;
    canvas.style.height = `${logicalHeight}px`;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    ctx.clearRect(0, 0, logicalWidth, logicalHeight);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);

    const baseScale = 0.08;
    const frontWidth = clamp(mmToPx(width) * baseScale, 120, 280);
    const frontHeight = clamp(mmToPx(height) * baseScale, 120, 280);

    const viewTop = 50;

    const drawLabel = (text, x, y) => {
      ctx.fillStyle = "#334155";
      ctx.font = "14px Arial";
      ctx.fillText(text, x, y);
    };

    const drawFrame = (x, y, w, h) => {
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 10);
      ctx.fill();
      ctx.stroke();
    };

    const drawIsometricShower = () => {
      const centerX = logicalWidth / 2;
      const centerY = 220;
      const isoScale = Math.min(0.13, 260 / Math.max(width, depth, 1));

      const w = width * isoScale;
      const h = height * isoScale;
      const d = depth * isoScale;

      ctx.fillStyle = "#1f2937";
      ctx.font = "bold 16px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Душевая кабина — изометрия", centerX, 30);

      const isoAngle = Math.PI / 6;
      const xA = centerX;
      const yA = centerY;
      const xB = xA + w * Math.cos(isoAngle);
      const yB = yA + w * Math.sin(isoAngle);
      const xC = xA - d * Math.cos(isoAngle);
      const yC = yA + d * Math.sin(isoAngle);
      const xD = xB + (xC - xA);
      const yD = yB + (yC - yA);
      const xE = xA;
      const yE = yA - h;
      const xF = xB;
      const yF = yB - h;
      const xG = xC;
      const yG = yC - h;
      const xH = xD;
      const yH = yD - h;

      ctx.lineWidth = 2;
      ctx.strokeStyle = "#0f172a";

      // Передняя грань
      ctx.fillStyle = "rgba(37, 99, 235, 0.12)";
      ctx.beginPath();
      ctx.moveTo(xA, yA);
      ctx.lineTo(xB, yB);
      ctx.lineTo(xF, yF);
      ctx.lineTo(xE, yE);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Левая грань
      ctx.fillStyle = "rgba(37, 99, 235, 0.07)";
      ctx.beginPath();
      ctx.moveTo(xA, yA);
      ctx.lineTo(xC, yC);
      ctx.lineTo(xG, yG);
      ctx.lineTo(xE, yE);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Верхняя грань
      ctx.fillStyle = "rgba(37, 99, 235, 0.18)";
      ctx.beginPath();
      ctx.moveTo(xE, yE);
      ctx.lineTo(xF, yF);
      ctx.lineTo(xH, yH);
      ctx.lineTo(xG, yG);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Задняя грань
      ctx.beginPath();
      ctx.moveTo(xB, yB);
      ctx.lineTo(xD, yD);
      ctx.lineTo(xH, yH);
      ctx.lineTo(xF, yF);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(xC, yC);
      ctx.lineTo(xD, yD);
      ctx.lineTo(xH, yH);
      ctx.lineTo(xG, yG);
      ctx.closePath();
      ctx.stroke();

      const doorFraction = Math.min(1, Math.max(0, doorSize / width));
      const doorStart = openingSide === "left" ? 0 : 1 - doorFraction;
      const doorEnd = openingSide === "left" ? doorFraction : 1;
      const doorAFraction = doorStart;
      const doorBFraction = doorEnd;

      const doorA = xA + (xB - xA) * doorAFraction;
      const doorB = yA + (yB - yA) * doorAFraction;
      const doorC = xA + (xB - xA) * doorBFraction;
      const doorD = yA + (yB - yA) * doorBFraction;
      const doorE = xE + (xF - xE) * doorAFraction;
      const doorF = yE + (yF - yE) * doorAFraction;
      const doorG = xE + (xF - xE) * doorBFraction;
      const doorH = yE + (yF - yE) * doorBFraction;

      ctx.fillStyle = "rgba(37, 99, 235, 0.25)";
      ctx.beginPath();
      ctx.moveTo(doorA, doorB);
      ctx.lineTo(doorC, doorD);
      ctx.lineTo(doorG, doorH);
      ctx.lineTo(doorE, doorF);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2;
      ctx.stroke();

      if (doorType === "sliding") {
        const panelInset = doorFraction * 0.5;
        const innerA =
          xA +
          (xB - xA) *
            (doorStart +
              panelInset * (openingSide === "left" ? 0 : 1 - doorFraction));
        const innerB =
          yA +
          (yB - yA) *
            (doorStart +
              panelInset * (openingSide === "left" ? 0 : 1 - doorFraction));
        const innerC =
          xA +
          (xB - xA) *
            (doorStart +
              doorFraction -
              panelInset * (openingSide === "left" ? 1 : 0));
        const innerD =
          yA +
          (yB - yA) *
            (doorStart +
              doorFraction -
              panelInset * (openingSide === "left" ? 1 : 0));
        const innerE =
          xE +
          (xF - xE) *
            (doorStart +
              panelInset * (openingSide === "left" ? 0 : 1 - doorFraction));
        const innerF =
          yE +
          (yF - yE) *
            (doorStart +
              panelInset * (openingSide === "left" ? 0 : 1 - doorFraction));
        const innerG =
          xE +
          (xF - xE) *
            (doorStart +
              doorFraction -
              panelInset * (openingSide === "left" ? 1 : 0));
        const innerH =
          yE +
          (yF - yE) *
            (doorStart +
              doorFraction -
              panelInset * (openingSide === "left" ? 1 : 0));

        ctx.fillStyle = "rgba(59, 130, 246, 0.25)";
        ctx.beginPath();
        ctx.moveTo(innerA, innerB);
        ctx.lineTo(innerC, innerD);
        ctx.lineTo(innerG, innerH);
        ctx.lineTo(innerE, innerF);
        ctx.closePath();
        ctx.fill();
      }

      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "12px Arial";
      ctx.fillText(`${height} мм`, xE - 45, (yE + yA) / 2);
      ctx.fillText(`${width} мм`, (xA + xB) / 2 + 10, yA + 5);
      ctx.fillText(`${depth} мм`, xC - 80, (yC + yA) / 2 + 10);

      ctx.textAlign = "center";
      ctx.font = "11px Arial";
      ctx.fillStyle = "#4b5563";
      ctx.fillText(
        `Габариты: ${width} × ${depth} × ${height} мм · Дверь: ${width} мм`,
        logicalWidth / 2,
        logicalHeight - 20,
      );
    };

    const drawDimensionLine = (x1, y1, x2, y2, labelText) => {
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "12px Arial";
      ctx.fillText(labelText, (x1 + x2) / 2 - 20, (y1 + y2) / 2 - 8);
    };

    const drawObjectPreview = () => {
      const label = productType === "door" ? "Дверь" : "Окно";
      const frameX = (logicalWidth - frontWidth) / 2;

      drawLabel(label, frameX, viewTop - 18);
      drawFrame(frameX, viewTop, frontWidth, frontHeight);

      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      holes.forEach((h) => {
        ctx.beginPath();
        ctx.arc(
          frameX + h.x * baseScale,
          viewTop + h.y * baseScale,
          h.r * baseScale,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      });

      if (productType === "door") {
        const hingeX =
          openingSide === "left"
            ? frameX + frontWidth * 0.08
            : frameX + frontWidth * 0.92;
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(hingeX, viewTop + frontHeight * 0.08);
        ctx.lineTo(hingeX, viewTop + frontHeight * 0.92);
        ctx.stroke();
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(hingeX, viewTop + frontHeight * 0.25, 28, 0, Math.PI / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(frameX + frontWidth * 0.1, viewTop + frontHeight * 0.5);
        ctx.lineTo(frameX + frontWidth * 0.9, viewTop + frontHeight * 0.5);
        ctx.moveTo(frameX + frontWidth * 0.5, viewTop + frontHeight * 0.1);
        ctx.lineTo(frameX + frontWidth * 0.5, viewTop + frontHeight * 0.9);
        ctx.stroke();
      }

      drawDimensionLine(
        frameX,
        viewTop + frontHeight + 18,
        frameX + frontWidth,
        viewTop + frontHeight + 18,
        `${width} мм`,
      );
      drawDimensionLine(
        frameX + frontWidth + 18,
        viewTop,
        frameX + frontWidth + 18,
        viewTop + frontHeight,
        `${height} мм`,
      );
    };

    if (productType === "shower") {
      drawIsometricShower();
    } else {
      drawObjectPreview();
    }
  }, [width, height, depth, holes, productType, doorType, openingSide]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",
        maxWidth: "900px",
        border: "1px solid #cbd5e1",
        borderRadius: 14,
      }}
    />
  );
}
