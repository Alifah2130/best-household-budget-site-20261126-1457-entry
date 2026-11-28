// HearthLedger charts: small pure functions that turn numbers into SVG
// strings. No library, no canvas, no network — the markup is inline in the
// page and every value shown is computed here from the data passed in.

function polar(cx, cy, r, degrees) {
  const rad = ((degrees - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    `L ${x3.toFixed(1)} ${y3.toFixed(1)}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)}`,
    'Z',
  ].join(' ');
}

// A ring chart of spending by category. `segments` is [{label, value, color}].
// Returns an SVG string; the centre shows the total passed in.
export function donut(segments, totalLabel, size = 200, thickness = 30) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 2;
  const rInner = rOuter - thickness;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="#dfe4dc" stroke-width="${thickness}"/><text x="${cx}" y="${cy}" text-anchor="middle" class="donut-center">${totalLabel}</text></svg>`;
  }
  let angle = 0;
  const parts = segments.map((seg) => {
    const sweep = (seg.value / total) * 360;
    // Leave a hairline gap between slices so neighbours stay readable.
    const gap = 1.2;
    const path = arcPath(cx, cy, rOuter, rInner, angle + gap / 2, angle + sweep - gap / 2);
    angle += sweep;
    return `<path d="${path}" fill="${seg.color}"><title>${seg.label}</title></path>`;
  });
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category">${parts.join('')}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${totalLabel}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-caption">spent</text></svg>`;
}

// Paired vertical bars: income beside spending for each month.
// `series` is [{label, income, spend}] in cents; values scale to the tallest bar.
export function pairedBars(series, width = 560, height = 220) {
  const topPad = 24;
  const bottomPad = 28;
  const max = Math.max(1, ...series.flatMap((s) => [s.income, s.spend]));
  const plotH = height - topPad - bottomPad;
  const groupW = width / series.length;
  const barW = Math.min(30, groupW / 3.2);
  const bars = [];
  const labels = [];
  series.forEach((s, i) => {
    const gx = i * groupW + groupW / 2;
    const incomeH = (s.income / max) * plotH;
    const spendH = (s.spend / max) * plotH;
    const base = topPad + plotH;
    bars.push(
      `<rect x="${(gx - barW - 3).toFixed(1)}" y="${(base - incomeH).toFixed(1)}" width="${barW}" height="${incomeH.toFixed(1)}" fill="#0e6b57"><title>${s.label} income</title></rect>`,
      `<rect x="${(gx + 3).toFixed(1)}" y="${(base - spendH).toFixed(1)}" width="${barW}" height="${spendH.toFixed(1)}" fill="#b3402e"><title>${s.label} spending</title></rect>`,
    );
    labels.push(`<text x="${gx.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="bar-label">${s.label}</text>`);
  });
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income and spending by month"><line x1="0" y1="${topPad + plotH}" x2="${width}" y2="${topPad + plotH}" stroke="#c9d2c7" stroke-width="1"/>${bars.join('')}${labels.join('')}</svg>`;
}

// A single horizontal meter: label, filled fraction, and a value at the end.
// Used for budgets and savings goals.
export function meter(label, fraction, valueText, tone = '#0e6b57') {
  const pct = Math.max(0, Math.min(1, fraction));
  const over = fraction > 1;
  return `<div class="meter"><div class="meter-head"><span>${label}</span><span class="meter-value">${valueText}</span></div><div class="meter-track"><div class="meter-fill${over ? ' over' : ''}" style="width:${(pct * 100).toFixed(1)}%;background:${over ? '#b3402e' : tone}"></div></div></div>`;
}
