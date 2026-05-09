import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';

export default function SuggestionResultSinglePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const payload = (location && location.state) || {};

  const result = payload.result ?? payload;
  const top = result?.top_choices || result?.top_crops || payload.top_crops || payload.top_choices || [];

  // helper: capitalize first character of a string (leave rest intact)
  const capitalizeStart = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v).trim();
    if (!s) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  // No confidence score displayed for suggestions — show top recommendation instead.

  // primary/top recommendation name (capitalized)
  const primaryRaw = (Array.isArray(top) && top.length) ? (top[0]?.crop || top[0]?.name || String(top[0])) : (result?.recommended_crop || '');
  const primary = capitalizeStart(primaryRaw);

  function downloadPDF() {
    try {
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });

      // Header similar to attached PDF
      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('Smart Uzhavan', 40, 60);
      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      doc.text('AI based crop disease and management', 40, 80);

      // Draw attributes table header area (green tint)
      const attrs = [
        ['State', payload.state || payload.selectedState || ''],
        ['Soil Type', payload.soilType || payload.soil || ''],
        ['N (Nitrogen)', payload.N ?? payload.nitrogen ?? ''],
        ['P (Phosphorus)', payload.P ?? payload.phosphorus ?? ''],
        ['K (Potassium)', payload.K ?? payload.potassium ?? ''],
        ['pH', payload.ph ?? ''],
        ['Temperature (°C)', payload.temperature ?? payload.temp ?? ''],
        ['Humidity (%)', payload.humidity ?? '-'],
        ['Rainfall (mm)', payload.rainfall ?? payload.rain ?? '']
      ];

      // Table layout: columns widths
      const startX = 40;
      const col1 = 84; // S.No
      const col2 = 221; // Description
      const col3 = 209; // Values
      let y = 110;

      // Header row (titles)
      doc.setFillColor(23, 158, 33); // green
      doc.setDrawColor(23, 158, 33);
      doc.rect(startX, y - 12, col1 + col2 + col3, 22, 'F');
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text('S.No', startX + 8, y);
      doc.text('Description', startX + col1 + 8, y);
      doc.text('Values', startX + col1 + col2 + 8, y);
      doc.setTextColor(0, 0, 0);
      y += 22;

      // Rows
      doc.setFontSize(10);
      for (let i = 0; i < attrs.length; i++) {
        const r = attrs[i];
        // alternate faint border fill
        if (i % 2 === 0) {
          doc.setFillColor(240, 255, 240);
          doc.rect(startX, y - 12, col1 + col2 + col3, 20, 'F');
        }
        doc.setDrawColor(220, 220, 220);
        doc.rect(startX, y - 12, col1, 20, 'S');
        doc.rect(startX + col1, y - 12, col2, 20, 'S');
        doc.rect(startX + col1 + col2, y - 12, col3, 20, 'S');

        doc.text(String(i + 1), startX + 8, y + 4);
        doc.text(String(r[0]), startX + col1 + 8, y + 4);
        doc.text(String(r[1]), startX + col1 + col2 + 8, y + 4);
        y += 20;
      }

      y += 8;
      // Result section header
      doc.setFontSize(13);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(23, 158, 33);
      doc.text('Result', startX, y);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 18;

      // Result table header
      doc.setFillColor(23, 158, 33);
      doc.rect(startX, y - 12, 520, 22, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text('S.No', startX + 8, y);
      doc.text('Crop Recommended', startX + 120, y);
      doc.setTextColor(0, 0, 0);
      y += 22;

      // List top crops (use up to 10 to match attached PDF)
      const list = Array.isArray(top) && top.length ? top.slice(0, 10) : (result?.recommended_crop ? [{ crop: result.recommended_crop }] : []);
      doc.setFontSize(10);
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        const name = it.crop || it.name || String(it);
        // row background
        if (i % 2 === 0) {
          doc.setFillColor(248, 255, 248);
          doc.rect(startX, y - 10, 520, 18, 'F');
        }
        doc.text(String(i + 1), startX + 8, y + 2);
        doc.text(capitalizeStart(name), startX + 120, y + 2);
        y += 18;
        // paginate if near bottom
        if (y > 760 && i < list.length - 1) {
          doc.addPage();
          y = 60;
        }
      }

      try { doc.save('crop_recommendation.pdf'); }
      catch (e) {
        const ab = doc.output('arraybuffer');
        const blob = new Blob([ab], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'crop_recommendation.pdf'; a.click();
        setTimeout(() => { URL.revokeObjectURL(url); }, 700);
      }
    } catch (err) {
      console.error('PDF error', err);
    }
  }

  function copyTop1() {
    try {
      if (Array.isArray(top) && top.length) {
        const t = top[0];
        const name = t.crop || t.name || String(t);
        navigator.clipboard.writeText(name).catch(() => {});
      } else if (result?.recommended_crop) {
        navigator.clipboard.writeText(String(result.recommended_crop)).catch(() => {});
      }
    } catch (e) { }
  }

  // render a single full-viewport page and ensure values are split into two columns without scrolling
  return (
    <div style={{ height: '100vh', padding: 12, background: 'linear-gradient(to bottom, #1c4f2c 50%, #78c18b 50%)', color: '#06121b', boxSizing: 'border-box' }}>
      <div style={{ height: '100%', background: '#ffffff', borderRadius: 10, boxShadow: '0 6px 20px rgba(8,20,30,0.06)', padding: 12, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <button onClick={() => {
              try {
                const src = payload?.source || result?.source || '';
                if (src === 'values') navigate('/crop-suggestion-by-values');
                else if (src === 'soil') navigate('/crop-suggestion-by-soil');
                else navigate('/crop-suggestion');
              } catch (e) { navigate('/crop-suggestion'); }
            }} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #e6edf0', background: '#fff', cursor: 'pointer' }}>⬅ Back</button>
        </div>

        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <div style={{ fontSize: 18, fontWeight: 800 }}>Crop recommendation</div>
        </div>

        <div style={{ marginTop: 6, color: '#475569', fontSize: 13, textAlign: 'left' }}>
          {payload.state || payload.selectedState || ''}
        </div>

        {/* main area: attributes in two columns across the top, then recommendation and top5 stacked below */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, flex: '1 1 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            {[
              ['Soil Type', payload.soilType || payload.soil || '-'],
              ['N (Nitrogen)', payload.N ?? payload.nitrogen ?? '-'],
              ['P (Phosphorus)', payload.P ?? payload.phosphorus ?? '-'],
              ['K (Potassium)', payload.K ?? payload.potassium ?? '-'],
              ['pH', payload.ph ?? '-'],
              ['Temperature (°C)', payload.temperature ?? payload.temp ?? '-'],
              ['Humidity (%)', payload.humidity ?? '-'],
              ['Rainfall (mm)', payload.rainfall ?? payload.rain ?? '-']
            ].map((it, i) => (
              <div key={i} style={{ background: 'rgba(58,162,39,0.03)', padding: '8px 10px', borderRadius: 8, border: '1px solid rgba(58,162,39,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 12, color: '#137835', fontWeight: 700 }}>{it[0]}</div>
                <div style={{ marginLeft: 8, color: '#0b1220', fontSize: 13 }}>{String(it[1])}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div>
              <div style={{ fontWeight: 800, marginBottom: 6 }}>Recommendation</div>
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{ width: '100%', maxWidth: 760, border: '1px solid #e6f5ea', borderRadius: 10, overflow: 'hidden', background: '#ffffff', boxSizing: 'border-box' }}>
                  <div style={{ width: '100%', overflowX: 'hidden', boxSizing: 'border-box' }}>
                    {/* primary recommendation removed to avoid duplicate display; Top‑5 table below shows recommendations */}
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: 13, tableLayout: 'fixed' }}>
                      <thead>
                        <tr>
                          <th style={{ textAlign: 'left', padding: '10px 12px', width: '64px', boxSizing: 'border-box', background: 'rgba(58,162,39,0.06)', color: '#179033', fontWeight: 700, borderBottom: '1px solid rgba(58,162,39,0.08)', borderTopLeftRadius: 8 }}>S.No</th>
                          <th style={{ textAlign: 'left', padding: '10px 12px', boxSizing: 'border-box', background: 'rgba(58,162,39,0.06)', color: '#179033', fontWeight: 700, borderBottom: '1px solid rgba(58,162,39,0.08)', borderTopRightRadius: 8 }}>Crop</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.isArray(top) && top.length ? top.slice(0,5).map((t, i) => {
                                      const rawName = t?.crop || t?.name || String(t);
                                      const dispName = capitalizeStart(rawName);
                                      return (
                                      <tr key={i} style={{ borderTop: i === 0 ? 'none' : '1px solid rgba(58,162,39,0.06)', background: (i % 2 === 1) ? 'rgba(58,162,39,0.03)' : 'transparent' }}>
                                        <td style={{ padding: '12px 14px', width: '64px', verticalAlign: 'middle', color: '#0b1220' }}>{i + 1}</td>
                                        <td style={{ padding: '12px 14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', verticalAlign: 'middle', color: '#0b1220' }}>{dispName}</td>
                                      </tr>
                                      );
                                    }) : (
                          <tr><td colSpan={2} style={{ padding: 12 }}>No recommendations available</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* buttons below the recommendation card, centered */}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
              <div style={{ display: 'flex', gap: 24 }}>
                <button onClick={copyTop1} style={{ padding: '14px 20px', minWidth: 160, background: '#3aa227ff', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14 }}>Copy Top</button>
                <button onClick={downloadPDF} style={{ padding: '14px 20px', minWidth: 160, background: '#3aa227ff', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14 }}>Download PDF</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

