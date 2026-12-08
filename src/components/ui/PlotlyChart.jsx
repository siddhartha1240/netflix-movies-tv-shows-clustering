import { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';

export default function PlotlyChart({ data, layout = {}, config = {}, className = 'w-full h-full', onClickPoint }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mergedLayout = {
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: {
        family: 'Inter, system-ui, sans-serif',
        color: '#a1a1aa',
        size: 11,
      },
      margin: { t: 20, r: 18, b: 44, l: 48 },
      hoverlabel: {
        bgcolor: '#18181c',
        bordercolor: '#E50914',
        font: { color: '#ffffff', size: 12, family: 'Inter, sans-serif' },
      },
      ...layout,
    };

    const mergedConfig = {
      responsive: true,
      displayModeBar: true,
      displaylogo: false,
      modeBarButtonsToRemove: ['lasso2d', 'select2d', 'autoScale2d'],
      ...config,
    };

    Plotly.react(el, data, mergedLayout, mergedConfig);

    if (onClickPoint) {
      el.on('plotly_click', onClickPoint);
    }

    const observer = new ResizeObserver(() => {
      if (el) Plotly.Plots.resize(el);
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (el && el.removeAllListeners) {
        el.removeAllListeners('plotly_click');
      }
    };
  }, [data, layout, config, onClickPoint]);

  useEffect(() => {
    const el = containerRef.current;
    return () => {
      if (el) Plotly.purge(el);
    };
  }, []);

  return <div ref={containerRef} className={className} />;
}
