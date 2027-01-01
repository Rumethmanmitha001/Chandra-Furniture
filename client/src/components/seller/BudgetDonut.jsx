import React, { useState } from 'react';
import { formatCurrency } from '../../utils/formatters';
import './BudgetDonut.css';

const CHART = {
  centerX: 110,
  centerY: 69,
  outerX: 80,
  outerY: 52,
  innerX: 48,
  innerY: 31,
  depth: 11,
};

function getPoint(angle, radiusX, radiusY, offsetY = 0) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: CHART.centerX + radiusX * Math.cos(radians),
    y: CHART.centerY + radiusY * Math.sin(radians) + offsetY,
  };
}

function getSegmentPath(startAngle, endAngle, offsetY = 0) {
  const span = Math.min(endAngle - startAngle, 359.999);
  const end = startAngle + span;
  const largeArc = span > 180 ? 1 : 0;
  const outerStart = getPoint(startAngle, CHART.outerX, CHART.outerY, offsetY);
  const outerEnd = getPoint(end, CHART.outerX, CHART.outerY, offsetY);
  const innerEnd = getPoint(end, CHART.innerX, CHART.innerY, offsetY);
  const innerStart = getPoint(startAngle, CHART.innerX, CHART.innerY, offsetY);

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${CHART.outerX} ${CHART.outerY} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${CHART.innerX} ${CHART.innerY} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
    'Z',
  ].join(' ');
}

function formatMetric(value, metric, currencySymbol) {
  return metric === 'revenue'
    ? formatCurrency(value, currencySymbol)
    : `${value.toLocaleString()} units`;
}

export default function BudgetDonut({ revenueData, unitsData, currencySymbol }) {
  const [metric, setMetric] = useState('revenue');
  const [selectedName, setSelectedName] = useState(null);
  const sourceData = metric === 'revenue' ? revenueData : unitsData;
  const chartData = (sourceData || [])
    .map((item) => ({ ...item, value: Number(item.value) }))
    .filter((item) => Number.isFinite(item.value) && item.value > 0);
  const total = chartData.reduce((sum, item) => sum + item.value, 0);
  const selectedItem = chartData.find((item) => item.name === selectedName);
  const activeSelectedName = selectedItem?.name || null;
  const centerValue = selectedItem?.value ?? total;
  const centerLabel = selectedItem?.name || (metric === 'revenue' ? 'Total revenue' : 'Units sold');

  let angle = -90;
  const segments = chartData.map((item) => {
    const startAngle = angle;
    angle += (item.value / total) * 360;
    return { ...item, startAngle, endAngle: angle };
  });

  const toggleSelection = (name) => {
    setSelectedName((current) => (current === name ? null : name));
  };

  return (
    <section className="bdg" data-stroke="on" aria-label="Sales by category">
      <header className="bdg-head">
        <div>
          <h3 className="bdg-title">Sales by Category</h3>
          <p className="bdg-subtitle">Explore the mix for this reporting period</p>
        </div>
        <div className="bdg-seg" role="group" aria-label="Category metric">
          {[
            { id: 'revenue', label: 'Revenue' },
            { id: 'units', label: 'Units' },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={metric === option.id}
              className="bdg-seg-opt"
              onClick={() => setMetric(option.id)}
            >
              {metric === option.id && <span className="bdg-seg-thumb" aria-hidden="true" />}
              <span className="bdg-seg-text">{option.label}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="bdg-plot">
        <svg
          viewBox="0 0 220 145"
          role="group"
          aria-label={`${metric === 'revenue' ? 'Revenue' : 'Units sold'} by category`}
        >
          {segments.length === 0 ? (
            <ellipse
              className="bdg-empty-track"
              cx={CHART.centerX}
              cy={CHART.centerY}
              rx={(CHART.outerX + CHART.innerX) / 2}
              ry={(CHART.outerY + CHART.innerY) / 2}
              strokeWidth={CHART.outerX - CHART.innerX}
            />
          ) : (
            <>
              {segments.map((segment) => {
                const isDimmed = activeSelectedName && activeSelectedName !== segment.name;
                const midpoint = ((segment.startAngle + segment.endAngle) / 2) * (Math.PI / 180);
                const isSelected = activeSelectedName === segment.name;
                const offsetX = isSelected ? Math.cos(midpoint) * 5 : 0;
                const offsetY = isSelected ? Math.sin(midpoint) * 5 : 0;

                return (
                  <g
                    key={`wall-${segment.name}`}
                    transform={`translate(${offsetX} ${offsetY})`}
                    style={{ '--c': segment.color }}
                  >
                    <path
                      d={getSegmentPath(segment.startAngle, segment.endAngle, CHART.depth)}
                      className="bdg-wall"
                      data-dim={isDimmed ? '' : undefined}
                    />
                  </g>
                );
              })}
              {segments.map((segment) => {
                const isDimmed = activeSelectedName && activeSelectedName !== segment.name;
                const midpoint = ((segment.startAngle + segment.endAngle) / 2) * (Math.PI / 180);
                const isSelected = activeSelectedName === segment.name;
                const offsetX = isSelected ? Math.cos(midpoint) * 5 : 0;
                const offsetY = isSelected ? Math.sin(midpoint) * 5 : 0;
                const percent = (segment.value / total) * 100;

                return (
                  <path
                    key={segment.name}
                    d={getSegmentPath(segment.startAngle, segment.endAngle)}
                    className="bdg-top"
                    data-dim={isDimmed ? '' : undefined}
                    transform={`translate(${offsetX} ${offsetY})`}
                    style={{ '--c': segment.color }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${segment.name}: ${formatMetric(segment.value, metric, currencySymbol)}, ${percent.toFixed(1)} percent`}
                    aria-pressed={isSelected}
                    onClick={() => toggleSelection(segment.name)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        toggleSelection(segment.name);
                      }
                    }}
                  />
                );
              })}
            </>
          )}
        </svg>

        <div className="bdg-mid" aria-live="polite">
          <span className="bdg-mid-label" title={centerLabel}>{centerLabel}</span>
          <strong className="bdg-fig">{formatMetric(centerValue, metric, currencySymbol)}</strong>
          {selectedItem && (
            <span className="bdg-mid-percent">
              {((selectedItem.value / total) * 100).toFixed(1)}% of total
            </span>
          )}
        </div>
      </div>

      {segments.length === 0 ? (
        <p className="bdg-empty-copy">No sales recorded for this reporting period.</p>
      ) : (
        <div className="bdg-keys" role="group" aria-label="Category legend">
          {segments.map((segment) => {
            const isSelected = activeSelectedName === segment.name;
            const isDimmed = activeSelectedName && !isSelected;
            const percent = (segment.value / total) * 100;
            return (
              <button
                key={segment.name}
                type="button"
                className="bdg-key"
                style={{ '--c': segment.color }}
                data-dim={isDimmed ? '' : undefined}
                aria-pressed={isSelected}
                onClick={() => toggleSelection(segment.name)}
              >
                <span className="bdg-dot" aria-hidden="true" />
                <span>{segment.name}</span>
                <span className="bdg-key-pct">{percent.toFixed(0)}%</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
