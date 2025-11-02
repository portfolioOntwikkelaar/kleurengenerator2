import React, { useState, useEffect, useMemo } from "react";
import rgbToHex from "./utils";

/*
  SingleColor:
  - toont weight en hex
  - kopieerknop met feedback (clipboard + keyboard Enter)
  - bepaalt tekstkleur (contrast) voor leesbaarheid
*/

const getLuminance = (r, g, b) => {
  // relative luminance (0..1)
  const srgb = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
};

const readableTextColor = (r, g, b) => {
  const lum = getLuminance(r, g, b);
  // Threshold chosen for good contrast: use dark text on light backgrounds
  return lum > 0.55 ? "#0b0b0b" : "#ffffff";
};

const SingleColor = ({ rgb, weight, index, hexColor, onGlobalCopy }) => {
  const [alert, setAlert] = useState(false);
  const bcg = rgb.join(","); // "r,g,b"
  const hexValue = `#${hexColor}`;
  const rgbValue = `rgb(${bcg})`;
  const textColor = useMemo(() => readableTextColor(...rgb), [rgb]);

  useEffect(() => {
    if (alert) {
      const t = setTimeout(() => setAlert(false), 2000);
      return () => clearTimeout(t);
    }
  }, [alert]);

  const handleCopy = async (val) => {
    try {
      await navigator.clipboard.writeText(val);
      setAlert(true);
      if (typeof onGlobalCopy === "function") onGlobalCopy(val);
    } catch (e) {
      // fallback: create temp input
      const ta = document.createElement("textarea");
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setAlert(true);
        if (typeof onGlobalCopy === "function") onGlobalCopy(val);
      } catch (err) {
        console.error("Kopieer mislukt", err);
      } finally {
        document.body.removeChild(ta);
      }
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCopy(hexValue);
    }
  };

  return (
    <article
      className="color"
      role="listitem"
      tabIndex="0"
      aria-label={`Kleur ${hexValue}, ${weight} procent`}
      onKeyDown={handleKey}
      style={{
        background: `linear-gradient(180deg, rgba(${bcg},0.98), rgba(${bcg},0.85))`,
        color: textColor,
      }}
      onClick={() => handleCopy(hexValue)}
    >
      <div className="color-meta">
        <p className="percent-value" style={{ color: textColor }}>
          {weight}%
        </p>
        <div className="values">
          <p className="color-value" style={{ color: textColor }}>
            {hexValue}
          </p>
          <p className="rgb-value" style={{ color: textColor }}>
            {rgbValue}
          </p>
        </div>
      </div>

      <div className="actions">
        <button
          className="copy-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleCopy(hexValue);
          }}
          aria-label={`Kopieer ${hexValue}`}
        >
          Kopieer
        </button>
        <button
          className="copy-btn alt"
          onClick={(e) => {
            e.stopPropagation();
            handleCopy(rgbValue);
          }}
          aria-label={`Kopieer ${rgbValue}`}
        >
          Kopieer RGB
        </button>
      </div>

      {alert && (
        <div className="alert" role="status" aria-live="polite">
          Gekopieerd: <strong>{hexValue}</strong>
        </div>
      )}
    </article>
  );
};

export default SingleColor;
