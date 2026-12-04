import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { DiagramKind } from '../../types/presentation';

interface ConceptualDiagramProps {
  kind: DiagramKind;
  reducedMotion?: boolean;
  className?: string;
}

export const ConceptualDiagram: React.FC<ConceptualDiagramProps> = ({
  kind,
  reducedMotion = false,
  className = '',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const allStaticTargets = el.querySelectorAll(
      '.diag-node, .diag-arrow, .diag-label, .diag-scatter, .diag-core, .diag-triad-top, .diag-triad-right, .diag-triad-left'
    );

    if (reducedMotion) {
      gsap.set(allStaticTargets, {
        opacity: 1,
        scale: 1,
        x: 0,
        y: 0,
      });
      el.querySelectorAll<SVGGeometryElement>('.diag-path').forEach((p) => {
        p.style.strokeDasharray = p.dataset.dash ?? 'none';
        p.style.strokeDashoffset = '0';
        p.style.opacity = '1';
      });
      el.querySelectorAll<SVGGeometryElement>('.diag-flow-stream').forEach((p) => {
        p.style.opacity = '0.45';
      });
      return;
    }

    const ctx = gsap.context(() => {
      const core = el.querySelectorAll('.diag-core');
      const nodes = el.querySelectorAll('.diag-node');
      const scatters = el.querySelectorAll<SVGGElement>('.diag-scatter');
      const paths = el.querySelectorAll<SVGGeometryElement>('.diag-path');
      const arrows = el.querySelectorAll('.diag-arrow');
      const labels = el.querySelectorAll('.diag-label');
      const flowStreams = el.querySelectorAll<SVGGeometryElement>('.diag-flow-stream');

      paths.forEach((path) => {
        try {
          const len = path.getTotalLength();
          path.style.strokeDasharray = `${len}`;
          path.style.strokeDashoffset = `${len}`;
        } catch {
          // non-geometry element
        }
      });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out', force3D: true } });

      // Diagram-specific Keynote choreography
      if (kind === 'waterfall-path') {
        // Sequential stair-step waterfall cascade: Node 0 -> Path 0 -> Node 1 -> Path 1 ...
        nodes.forEach((node, idx) => {
          const t = idx * 0.16;
          tl.fromTo(
            node,
            { opacity: 0, x: 24, y: -12 },
            { opacity: 1, x: 0, y: 0, duration: 0.42 },
            t
          );
          const p = paths[idx];
          if (p) {
            tl.to(
              p,
              { strokeDashoffset: 0, opacity: 1, duration: 0.34, ease: 'power2.inOut' },
              t + 0.16
            );
          }
        });
        if (labels.length > 0) {
          tl.fromTo(labels, { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.06 }, 0.35);
        }
      } else if (kind === 'feasibility-triad') {
        // 3 interlocking circles glide inward from 3 vertices to lock onto center seal
        const top = el.querySelector('.diag-triad-top');
        const right = el.querySelector('.diag-triad-right');
        const left = el.querySelector('.diag-triad-left');
        if (top) {
          tl.fromTo(top, { opacity: 0, y: -28, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.65 }, 0.05);
        }
        if (right) {
          tl.fromTo(right, { opacity: 0, x: 26, y: 20, scale: 0.92 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.65 }, 0.16);
        }
        if (left) {
          tl.fromTo(left, { opacity: 0, x: -26, y: 20, scale: 0.92 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.65 }, 0.27);
        }
        if (arrows.length > 0) {
          tl.fromTo(
            arrows,
            { opacity: 0, scale: 0.6 },
            { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.7)', transformOrigin: 'center center' },
            0.55
          );
        }
        if (labels.length > 0) {
          tl.fromTo(labels, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.06 }, 0.42);
        }
      } else if (kind === 'analysis-funnel' || kind === 'general-dfd' || kind === 'three-chapters-link') {
        // Ordered RTL pipeline build: node[i] -> path[i] + arrow[i] -> node[i+1]
        nodes.forEach((node, idx) => {
          const t = idx * 0.18;
          tl.fromTo(
            node,
            { opacity: 0, x: 24, scale: 0.95 },
            { opacity: 1, x: 0, scale: 1, duration: 0.44, transformOrigin: 'center center' },
            t
          );
          const p = paths[idx];
          const a = arrows[idx];
          if (p) {
            tl.to(p, { strokeDashoffset: 0, opacity: 1, duration: 0.3, ease: 'power2.inOut' }, t + 0.16);
          }
          if (a) {
            tl.fromTo(a, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, transformOrigin: 'center center' }, t + 0.34);
          }
        });
        if (labels.length > 0) {
          tl.fromTo(labels, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.05 }, 0.3);
        }
      } else if (kind === 'hypothetical-dfd') {
        // 7-step animated Data Flow trace: Step 1..7 + progressive path drawing
        nodes.forEach((node, idx) => {
          const t = idx * 0.14;
          tl.fromTo(
            node,
            { opacity: 0, scale: 0.92, y: 10 },
            { opacity: 1, scale: 1, y: 0, duration: 0.4, transformOrigin: 'center center' },
            t
          );
          const p = paths[idx];
          const a = arrows[idx];
          if (p) {
            tl.to(p, { strokeDashoffset: 0, opacity: 1, duration: 0.32, ease: 'power2.inOut' }, t + 0.14);
          }
          if (a) {
            tl.fromTo(a, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.24, transformOrigin: 'center center' }, t + 0.32);
          }
        });
      } else {
        // Radial / Hub / Layered / Convergence diagrams
        if (core.length > 0) {
          tl.fromTo(
            core,
            { opacity: 0, scale: 0.86 },
            { opacity: 1, scale: 1, duration: 0.52, ease: 'back.out(1.4)', transformOrigin: 'center center' },
            0.04
          );
        }

        if (nodes.length > 0) {
          tl.fromTo(
            nodes,
            { opacity: 0, scale: 0.92, y: 10 },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.46,
              stagger: 0.075,
              transformOrigin: 'center center',
            },
            core.length > 0 ? 0.22 : 0.05
          );
        }

        if (scatters.length > 0) {
          scatters.forEach((node, idx) => {
            const dx = Number(node.dataset.dx ?? 0);
            const dy = Number(node.dataset.dy ?? 0);
            tl.fromTo(
              node,
              { opacity: 0, x: dx, y: dy, scale: 0.9 },
              { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.78, ease: 'power3.out' },
              0.16 + idx * 0.065
            );
          });
        }

        if (paths.length > 0) {
          tl.to(
            paths,
            {
              strokeDashoffset: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.07,
              ease: 'power2.inOut',
            },
            0.34
          );
        }

        if (arrows.length > 0) {
          tl.fromTo(
            arrows,
            { opacity: 0, scale: 0.6 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.32,
              stagger: 0.05,
              transformOrigin: 'center center',
            },
            '-=0.22'
          );
        }

        if (labels.length > 0) {
          tl.fromTo(
            labels,
            { opacity: 0, y: 6 },
            { opacity: 1, y: 0, duration: 0.35, stagger: 0.045 },
            '-=0.18'
          );
        }
      }

      // Restore dashed patterns on dashed reference paths after draw-in completes
      paths.forEach((path) => {
        if (path.dataset.dash) {
          tl.set(path, { strokeDasharray: path.dataset.dash }, '+=0');
        }
      });

      // Live Data Flow pulse stream (only on DFD / Hub / Interaction diagrams; auto-reverted cleanly on slide exit)
      if (flowStreams.length > 0) {
        tl.fromTo(
          flowStreams,
          { opacity: 0 },
          { opacity: 0.85, duration: 0.4 },
          '-=0.1'
        );
        gsap.to(flowStreams, {
          strokeDashoffset: -32,
          duration: 1.5,
          ease: 'none',
          repeat: -1,
        });
      }
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [kind, reducedMotion]);

  return (
    <div ref={rootRef} className={`w-full h-full select-none ${className}`}>
      {kind === 'scattered-to-unified' && <ScatteredToUnifiedDiagram />}
      {kind === 'digital-waqf-hub' && <DigitalWaqfHubDiagram />}
      {kind === 'waqf-parties' && <WaqfPartiesDiagram />}
      {kind === 'waterfall-path' && <WaterfallPathDiagram />}
      {kind === 'feasibility-triad' && <FeasibilityTriadDiagram />}
      {kind === 'analysis-funnel' && <AnalysisFunnelDiagram />}
      {kind === 'user-platform-interaction' && <UserPlatformInteractionDiagram />}
      {kind === 'conceptual-platform-map' && <ConceptualPlatformMapDiagram />}
      {kind === 'core-processes-map' && <CoreProcessesMapDiagram />}
      {kind === 'general-dfd' && <GeneralDfdDiagram />}
      {kind === 'hypothetical-dfd' && <HypotheticalDfdDiagram />}
      {kind === 'three-chapters-link' && <ThreeChaptersLinkDiagram />}
      {kind === 'closing-convergence' && <ClosingConvergenceDiagram />}
    </div>
  );
};

// Slide 5: Elements move from scattered positions to unified center
const ScatteredToUnifiedDiagram: React.FC = () => {
  const cx = 440;
  const cy = 200;
  const nodes = [
    { label: 'الأصول', x: 440, y: 55, dx: 0, dy: -48 },
    { label: 'الوثائق', x: 690, y: 115, dx: 76, dy: -38 },
    { label: 'المواقع', x: 690, y: 285, dx: 76, dy: 38 },
    { label: 'العقود', x: 440, y: 345, dx: 0, dy: 48 },
    { label: 'المعاملات المالية', x: 190, y: 285, dx: -76, dy: 38 },
    { label: 'شروط الواقفين والمستفيدون', x: 190, y: 115, dx: -76, dy: -38 },
  ];

  return (
    <svg viewBox="0 0 880 400" className="w-full h-full overflow-visible">
      <circle
        cx={cx}
        cy={cy}
        r="138"
        fill="none"
        stroke="#E7E4DE"
        strokeWidth="1.2"
        data-dash="5 5"
        className="diag-path"
      />
      {nodes.map((n) => (
        <line
          key={`l-${n.label}`}
          x1={cx}
          y1={cy}
          x2={n.x}
          y2={n.y}
          stroke="#C5A15B"
          strokeWidth="1.6"
          className="diag-path"
        />
      ))}

      <g className="diag-core">
        <circle cx={cx} cy={cy} r="76" fill="#FAF9F6" stroke="#C5A15B" strokeWidth="2.2" />
        <text x={cx} y={cy - 6} textAnchor="middle" fill="#191919" fontSize="16" fontWeight="700" className="font-display">
          المنصة الرقمية
        </text>
        <text x={cx} y={cy + 18} textAnchor="middle" fill="#C5A15B" fontSize="13" fontWeight="600" className="font-display">
          التصور المترابط
        </text>
      </g>

      {nodes.map((n) => (
        <g key={n.label} className="diag-scatter" data-dx={n.dx} data-dy={n.dy}>
          <rect x={n.x - 102} y={n.y - 24} width="204" height="48" rx="4" fill="#FFFFFF" stroke="#E7E4DE" strokeWidth="1.5" />
          <text x={n.x} y={n.y + 6} textAnchor="middle" fill="#191919" fontSize="14.5" fontWeight="600" className="font-display">
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
};

// Slide 6: Digital Waqf Asset — Hypothetical property in center with 7 animated gold lines + data flow stream
const DigitalWaqfHubDiagram: React.FC = () => {
  const cx = 440;
  const cy = 205;
  const satellites = [
    { label: 'وثيقة الوقف', x: 440, y: 42 },
    { label: 'بيانات الأصل', x: 705, y: 88 },
    { label: 'الموقع والحدود', x: 750, y: 215 },
    { label: 'الناظر', x: 660, y: 342 },
    { label: 'عقد الإيجار', x: 220, y: 342 },
    { label: 'الإيرادات', x: 130, y: 215 },
    { label: 'المستفيدون وشروط الواقف', x: 175, y: 88 },
  ];

  return (
    <svg viewBox="0 0 880 410" className="w-full h-full overflow-visible">
      {satellites.map((s) => (
        <g key={`p-${s.label}`}>
          <line
            x1={cx}
            y1={cy}
            x2={s.x}
            y2={s.y}
            stroke="#D8C08D"
            strokeWidth="2"
            className="diag-path"
          />
          <line
            x1={cx}
            y1={cy}
            x2={s.x}
            y2={s.y}
            stroke="#C5A15B"
            strokeWidth="2.2"
            strokeDasharray="5 11"
            strokeLinecap="round"
            className="diag-flow-stream"
          />
          <circle
            cx={(cx + s.x) / 2}
            cy={(cy + s.y) / 2}
            r="3.5"
            fill="#C5A15B"
            className="diag-arrow"
          />
        </g>
      ))}

      <g className="diag-core">
        <rect x={cx - 108} y={cy - 54} width="216" height="108" rx="6" fill="#FAF9F6" stroke="#C5A15B" strokeWidth="2.4" />
        <text x={cx} y={cy - 14} textAnchor="middle" fill="#C5A15B" fontSize="11.5" fontWeight="700">
          مثال افتراضي في المحور
        </text>
        <text x={cx} y={cy + 10} textAnchor="middle" fill="#191919" fontSize="17" fontWeight="700" className="font-display">
          العقار الوقفي الرقمي
        </text>
        <text x={cx} y={cy + 34} textAnchor="middle" fill="#737373" fontSize="11.5" className="diag-label">
          محور الترابط الشامل
        </text>
      </g>

      {satellites.map((s, idx) => (
        <g key={s.label} className="diag-node">
          <rect x={s.x - 105} y={s.y - 24} width="210" height="48" rx="4" fill="#FFFFFF" stroke="#E7E4DE" strokeWidth="1.5" />
          <text x={s.x} y={s.y + 5} textAnchor="middle" fill="#191919" fontSize="13.5" fontWeight="600" className="font-display">
            {String(idx + 1).padStart(2, '0')} · {s.label}
          </text>
        </g>
      ))}
    </svg>
  );
};

// Slide 8: 6 Parties of the Waqf System
const WaqfPartiesDiagram: React.FC = () => {
  const parties = [
    { x: 670, y: 45, title: 'الواقف', role: 'منشئ الوقف ومحدد شروطه ومصارفه' },
    { x: 350, y: 45, title: 'الجهة المشرفة على الأوقاف', role: 'الإشراف التنظيمي والرقابة العامة' },
    { x: 30, y: 45, title: 'ناظر الوقف أو متوليه', role: 'إدارة الأصل وحفظه وتنفيذ الشرط' },
    { x: 670, y: 265, title: 'الوكلاء والموظفون الميدانيون', role: 'الحصر والمعاينة وتوثيق السجلات' },
    { x: 350, y: 265, title: 'المستأجرون', role: 'المنتفعون بالأعيان وفق عقود منظمة' },
    { x: 30, y: 265, title: 'المستفيدون', role: 'المستحقون لمنفعة الوقف وثمرته' },
  ];

  return (
    <svg viewBox="0 0 920 370" className="w-full h-full overflow-visible">
      <g className="diag-core">
        <rect x="335" y="155" width="250" height="58" rx="4" fill="#FAF9F6" stroke="#C5A15B" strokeWidth="2" />
        <text x="460" y="189" textAnchor="middle" fill="#191919" fontSize="15.5" fontWeight="700" className="font-display">
          المنظومة والأصل الوقفي
        </text>
      </g>

      {parties.map((p) => {
        const px = p.x + 110;
        const py = p.y < 150 ? p.y + 66 : p.y;
        const targetY = p.y < 150 ? 155 : 213;
        return (
          <g key={`link-${p.title}`}>
            <line x1={px} y1={py} x2="460" y2={targetY} stroke="#D8C08D" strokeWidth="1.5" className="diag-path" />
          </g>
        );
      })}

      {parties.map((p, idx) => (
        <g key={p.title} className="diag-node">
          <rect x={p.x} y={p.y} width="220" height="66" rx="4" fill="#FFFFFF" stroke="#E7E4DE" strokeWidth="1.5" />
          <text x={p.x + 204} y={p.y + 24} textAnchor="start" fill="#C5A15B" fontSize="11.5" fontWeight="700" className="tabular-nums">
            0{idx + 1}
          </text>
          <text x={p.x + 110} y={p.y + 26} textAnchor="middle" fill="#191919" fontSize="14.5" fontWeight="700" className="font-display">
            {p.title}
          </text>
          <text x={p.x + 110} y={p.y + 49} textAnchor="middle" fill="#737373" fontSize="11.5" className="diag-label">
            {p.role}
          </text>
        </g>
      ))}
    </svg>
  );
};

// Slide 13: Waterfall Model Cascade
const WaterfallPathDiagram: React.FC = () => {
  const steps = [
    { num: '01', title: 'جمع وتحليل المتطلبات', note: 'نطاق المناقشة الحالية', current: true },
    { num: '02', title: 'تصميم النظام والمعمارية', note: 'مرحلة لاحقة', current: false },
    { num: '03', title: 'التطوير والبرمجة', note: 'مرحلة لاحقة', current: false },
    { num: '04', title: 'الاختبار والتكامل', note: 'مرحلة لاحقة', current: false },
    { num: '05', title: 'التشغيل والصيانة', note: 'مرحلة لاحقة', current: false },
  ];

  return (
    <svg viewBox="0 0 900 360" className="w-full h-full overflow-visible">
      {steps.map((s, idx) => {
        const x = 670 - idx * 160;
        const y = 26 + idx * 60;
        return (
          <g key={s.num}>
            {idx < steps.length - 1 && (
              <path
                d={`M ${x} ${y + 30} L ${x - 32} ${y + 30} L ${x - 32} ${y + 72}`}
                fill="none"
                stroke="#C5A15B"
                strokeWidth="1.8"
                className="diag-path"
              />
            )}
            <g className="diag-node">
              <rect
                x={x}
                y={y}
                width="210"
                height="56"
                rx="4"
                fill={s.current ? '#FAF9F6' : '#FFFFFF'}
                stroke={s.current ? '#C5A15B' : '#E7E4DE'}
                strokeWidth={s.current ? '2' : '1.4'}
              />
              <text x={x + 194} y={y + 24} textAnchor="start" fill="#C5A15B" fontSize="12" fontWeight="700" className="tabular-nums">
                {s.num}
              </text>
              <text x={x + 102} y={y + 26} textAnchor="middle" fill="#191919" fontSize="13.5" fontWeight="700" className="font-display">
                {s.title}
              </text>
              <text x={x + 102} y={y + 45} textAnchor="middle" fill="#737373" fontSize="11" className="diag-label">
                {s.note}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};

// Slide 17: Feasibility Triad (3 Interlocking Circles)
const FeasibilityTriadDiagram: React.FC = () => {
  return (
    <svg viewBox="0 0 540 360" className="w-full h-full overflow-visible">
      <circle cx="270" cy="128" r="95" fill="#FAF9F6" fillOpacity="0.85" stroke="#C5A15B" strokeWidth="1.8" className="diag-triad-top" />
      <circle cx="195" cy="238" r="95" fill="#FFFFFF" fillOpacity="0.82" stroke="#D8C08D" strokeWidth="1.8" className="diag-triad-left" />
      <circle cx="345" cy="238" r="95" fill="#FFFFFF" fillOpacity="0.82" stroke="#D8C08D" strokeWidth="1.8" className="diag-triad-right" />

      <text x="270" y="114" textAnchor="middle" fill="#191919" fontSize="15" fontWeight="700" className="font-display diag-label">
        الجدوى الفنية
      </text>
      <text x="270" y="136" textAnchor="middle" fill="#737373" fontSize="11.5" className="diag-label">
        والتقنية
      </text>

      <text x="172" y="254" textAnchor="middle" fill="#191919" fontSize="15" fontWeight="700" className="font-display diag-label">
        الجدوى التشغيلية
      </text>

      <text x="368" y="254" textAnchor="middle" fill="#191919" fontSize="15" fontWeight="700" className="font-display diag-label">
        الجدوى الاقتصادية
      </text>

      <g className="diag-arrow">
        <circle cx="270" cy="202" r="34" fill="#FFFFFF" stroke="#C5A15B" strokeWidth="1.8" />
        <text x="270" y="206" textAnchor="middle" fill="#C5A15B" fontSize="12" fontWeight="700" className="font-display">
          صلاحية التنفيذ
        </text>
      </g>
    </svg>
  );
};

// Slide 18: Reality -> Gathering -> Analysis -> Requirements
const AnalysisFunnelDiagram: React.FC = () => {
  const nodes = [
    { x: 685, num: '01', title: 'الواقع الحالي', sub: 'تشخيص التحديات' },
    { x: 465, num: '02', title: 'جمع المعلومات', sub: 'مقابلات · استبيانات · معاينة' },
    { x: 245, num: '03', title: 'التحليل', sub: 'تصنيف وتفكيك الاحتياجات' },
    { x: 25, num: '04', title: 'المتطلبات', sub: 'أساس التصميم والتنفيذ' },
  ];
  return (
    <svg viewBox="0 0 880 210" className="w-full h-full overflow-visible">
      {[685, 465, 245].map((x, idx) => (
        <g key={idx}>
          <line x1={x} y1="105" x2={x - 34} y2="105" stroke="#C5A15B" strokeWidth="2" className="diag-path" />
          <polygon points={`${x - 28},99 ${x - 38},105 ${x - 28},111`} fill="#C5A15B" className="diag-arrow" />
        </g>
      ))}
      {nodes.map((n, i) => (
        <g key={n.num} className="diag-node">
          <rect
            x={n.x}
            y="42"
            width="176"
            height="126"
            rx="4"
            fill={i === 3 ? '#FAF9F6' : '#FFFFFF'}
            stroke={i === 3 ? '#C5A15B' : '#E7E4DE'}
            strokeWidth={i === 3 ? '2' : '1.4'}
          />
          <text x={n.x + 158} y="70" textAnchor="start" fill="#C5A15B" fontSize="12.5" fontWeight="700" className="tabular-nums">
            {n.num}
          </text>
          <text x={n.x + 88} y="106" textAnchor="middle" fill="#191919" fontSize="16" fontWeight="700" className="font-display">
            {n.title}
          </text>
          <text x={n.x + 88} y="136" textAnchor="middle" fill="#737373" fontSize="11.5" className="diag-label">
            {n.sub}
          </text>
        </g>
      ))}
    </svg>
  );
};

// Slide 24: Simplified Conceptual User-Platform Interaction
const UserPlatformInteractionDiagram: React.FC = () => {
  const users = [
    { y: 36, title: 'الإدارة والجهة المشرفة' },
    { y: 108, title: 'النظار أو المتولون' },
    { y: 180, title: 'الوكلاء والموظفون الميدانيون' },
    { y: 252, title: 'المستأجرون' },
    { y: 324, title: 'المستفيدون' },
  ];
  const zones = [
    { y: 55, title: 'الخدمات والطلبات الإلكترونية' },
    { y: 165, title: 'العمليات الوقفية والتوثيقية' },
    { y: 275, title: 'البيانات والوثائق والخرائط' },
  ];

  const links: Array<[number, number]> = [
    [0, 0], [0, 1], [0, 2],
    [1, 1], [1, 2],
    [2, 1], [2, 2],
    [3, 0], [3, 1],
    [4, 0], [4, 2],
  ];

  return (
    <svg viewBox="0 0 880 395" className="w-full h-full overflow-visible">
      {links.map(([uIdx, zIdx], i) => {
        const d = `M 620 ${users[uIdx].y + 24} C 490 ${users[uIdx].y + 24}, 420 ${zones[zIdx].y + 32}, 300 ${zones[zIdx].y + 32}`;
        return (
          <g key={i}>
            <path
              d={d}
              fill="none"
              stroke="#E9DDBF"
              strokeWidth="1.4"
              className="diag-path"
            />
            <path
              d={d}
              fill="none"
              stroke="#C5A15B"
              strokeWidth="1.6"
              strokeDasharray="6 10"
              strokeLinecap="round"
              className="diag-flow-stream"
            />
          </g>
        );
      })}

      {users.map((u) => (
        <g key={u.title} className="diag-node">
          <rect x="620" y={u.y} width="230" height="48" rx="4" fill="#FFFFFF" stroke="#E7E4DE" strokeWidth="1.4" />
          <text x="735" y={u.y + 29} textAnchor="middle" fill="#191919" fontSize="13.5" fontWeight="600" className="font-display">
            {u.title}
          </text>
        </g>
      ))}

      {zones.map((z) => (
        <g key={z.title} className="diag-node">
          <rect x="30" y={z.y} width="270" height="64" rx="4" fill="#FAF9F6" stroke="#C5A15B" strokeWidth="1.6" />
          <text x="165" y={z.y + 37} textAnchor="middle" fill="#191919" fontSize="14.5" fontWeight="700" className="font-display">
            {z.title}
          </text>
        </g>
      ))}

      <text x="440" y="388" textAnchor="middle" fill="#737373" fontSize="11.5" className="diag-label">
        مخطط مفاهيمي تحليلي مبسط يوضح التفاعل العام دون فرض صلاحيات تفصيلية غير موثقة
      </text>
    </svg>
  );
};

// Slide 25: General Conceptual Platform Architecture (5 Components)
const ConceptualPlatformMapDiagram: React.FC = () => {
  return (
    <svg viewBox="0 0 880 370" className="w-full h-full overflow-visible">
      <line x1="440" y1="90" x2="440" y2="140" stroke="#C5A15B" strokeWidth="1.8" className="diag-path" />
      <line x1="440" y1="215" x2="440" y2="265" stroke="#C5A15B" strokeWidth="1.8" className="diag-path" />
      <line x1="440" y1="215" x2="170" y2="265" stroke="#C5A15B" strokeWidth="1.8" className="diag-path" />
      <line x1="440" y1="215" x2="710" y2="265" stroke="#C5A15B" strokeWidth="1.8" className="diag-path" />

      <g className="diag-node">
        <rect x="260" y="25" width="360" height="65" rx="4" fill="#FFFFFF" stroke="#E7E4DE" strokeWidth="1.5" />
        <text x="440" y="63" textAnchor="middle" fill="#191919" fontSize="16" fontWeight="700" className="font-display">
          المستخدمون والأطراف المعنية
        </text>
      </g>

      <g className="diag-core">
        <rect x="220" y="140" width="440" height="75" rx="4" fill="#FAF9F6" stroke="#C5A15B" strokeWidth="2" />
        <text x="440" y="183" textAnchor="middle" fill="#191919" fontSize="17" fontWeight="700" className="font-display">
          طبقة الخدمات والعمليات الرئيسية
        </text>
      </g>

      {[
        { x: 590, title: 'مخازن البيانات' },
        { x: 320, title: 'أرشيف الوثائق' },
        { x: 50, title: 'المعلومات الجغرافية' },
      ].map((b) => (
        <g key={b.title} className="diag-node">
          <rect x={b.x} y="265" width="240" height="72" rx="4" fill="#FFFFFF" stroke="#E7E4DE" strokeWidth="1.5" />
          <text x={b.x + 120} y="307" textAnchor="middle" fill="#191919" fontSize="15" fontWeight="700" className="font-display">
            {b.title}
          </text>
        </g>
      ))}
    </svg>
  );
};

// Slide 26: 8 Core Processes Map
const CoreProcessesMapDiagram: React.FC = () => {
  const items = [
    'إدارة الحسابات والصلاحيات',
    'إدارة الأوقاف والأصول',
    'الأرشفة ومعالجة الوثائق',
    'الحصر الجغرافي',
    'شروط الواقفين والمستفيدون',
    'العقود والإيجارات',
    'المعاملات المالية',
    'الخدمات والطلبات الإلكترونية',
  ];

  return (
    <svg viewBox="0 0 920 350" className="w-full h-full overflow-visible">
      <g className="diag-core">
        <rect x="335" y="140" width="250" height="70" rx="4" fill="#FAF9F6" stroke="#C5A15B" strokeWidth="2" />
        <text x="460" y="180" textAnchor="middle" fill="#191919" fontSize="16" fontWeight="700" className="font-display">
          نواة المنصة المقترحة
        </text>
      </g>

      {items.map((label, idx) => {
        const isTop = idx < 4;
        const col = idx % 4;
        const x = 700 - col * 225;
        const y = isTop ? 25 : 265;
        const px = x + 95;
        const py = isTop ? y + 60 : y;
        const ty = isTop ? 140 : 210;
        return (
          <g key={label}>
            <line x1="460" y1={ty} x2={px} y2={py} stroke="#D8C08D" strokeWidth="1.4" className="diag-path" />
            <g className="diag-node">
              <rect x={x} y={y} width="190" height="60" rx="4" fill="#FFFFFF" stroke="#E7E4DE" strokeWidth="1.4" />
              <text x={x + 174} y={y + 22} textAnchor="start" fill="#C5A15B" fontSize="11" fontWeight="700" className="tabular-nums">
                0{idx + 1}
              </text>
              <text x={x + 95} y={y + 42} textAnchor="middle" fill="#191919" fontSize="13" fontWeight="600" className="font-display">
                {label}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};

// Slide 27: General Data Flow Diagram (Users -> Processes -> Data Stores -> Output Info)
const GeneralDfdDiagram: React.FC = () => {
  const boxes = [
    { x: 685, num: '01', title: 'المستخدمون', sub: 'مصدر الإدخالات والطلبات' },
    { x: 465, num: '02', title: 'العمليات', sub: 'معالجة وربط وتحقق' },
    { x: 245, num: '03', title: 'مخازن البيانات', sub: 'بيانات · وثائق · خرائط' },
    { x: 25, num: '04', title: 'المعلومات الناتجة', sub: 'مخرجات وتقارير منظمة' },
  ];
  return (
    <svg viewBox="0 0 880 230" className="w-full h-full overflow-visible">
      {[685, 465, 245].map((x, idx) => (
        <g key={idx}>
          <line x1={x} y1="115" x2={x - 34} y2="115" stroke="#E9DDBF" strokeWidth="2.2" className="diag-path" />
          <line
            x1={x}
            y1="115"
            x2={x - 34}
            y2="115"
            stroke="#C5A15B"
            strokeWidth="2.2"
            strokeDasharray="6 10"
            strokeLinecap="round"
            className="diag-flow-stream"
          />
          <polygon points={`${x - 28},109 ${x - 38},115 ${x - 28},121`} fill="#C5A15B" className="diag-arrow" />
        </g>
      ))}
      {boxes.map((b, i) => (
        <g key={b.num} className="diag-node">
          <rect
            x={b.x}
            y="45"
            width="176"
            height="140"
            rx="4"
            fill={i === 3 ? '#FAF9F6' : '#FFFFFF'}
            stroke={i === 3 ? '#C5A15B' : '#E7E4DE'}
            strokeWidth={i === 3 ? '2' : '1.4'}
          />
          <text x={b.x + 158} y="74" textAnchor="start" fill="#C5A15B" fontSize="12.5" fontWeight="700" className="tabular-nums">
            {b.num}
          </text>
          <text x={b.x + 88} y="116" textAnchor="middle" fill="#191919" fontSize="16.5" fontWeight="700" className="font-display">
            {b.title}
          </text>
          <text x={b.x + 88} y="148" textAnchor="middle" fill="#737373" fontSize="12" className="diag-label">
            {b.sub}
          </text>
        </g>
      ))}
    </svg>
  );
};

// Slide 28: Analytical Data Flow Example (7-step animated SVG lines & live traveling stream)
const HypotheticalDfdDiagram: React.FC = () => {
  const steps = [
    { x: 730, y: 40, num: '01', title: 'إدخال بيانات الأصل' },
    { x: 495, y: 40, num: '02', title: 'ربط الوثيقة' },
    { x: 260, y: 40, num: '03', title: 'تسجيل الموقع والحدود' },
    { x: 25, y: 40, num: '04', title: 'ربط بيانات الناظر' },
    { x: 615, y: 215, num: '05', title: 'تسجيل بيانات العقد' },
    { x: 375, y: 215, num: '06', title: 'ربط بيانات الإيرادات' },
    { x: 95, y: 215, num: '07', title: 'تنظيم المستفيدين وشروط الواقف', wide: true },
  ];

  return (
    <svg viewBox="0 0 940 315" className="w-full h-full overflow-visible">
      {/* Row 1 connectors */}
      {[730, 495, 260].map((x, i) => (
        <g key={`r1-${i}`}>
          <line x1={x} y1="80" x2={x - 42} y2="80" stroke="#E9DDBF" strokeWidth="2.2" className="diag-path" />
          <line
            x1={x}
            y1="80"
            x2={x - 42}
            y2="80"
            stroke="#C5A15B"
            strokeWidth="2.2"
            strokeDasharray="6 10"
            strokeLinecap="round"
            className="diag-flow-stream"
          />
          <polygon points={`${x - 36},75 ${x - 46},80 ${x - 36},85`} fill="#C5A15B" className="diag-arrow" />
        </g>
      ))}

      {/* Bridge Step 4 -> Step 5 */}
      <path
        d="M 118 120 L 118 165 L 708 165 L 708 215"
        fill="none"
        stroke="#E9DDBF"
        strokeWidth="2"
        data-dash="5 4"
        className="diag-path"
      />
      <path
        d="M 118 120 L 118 165 L 708 165 L 708 215"
        fill="none"
        stroke="#C5A15B"
        strokeWidth="2.2"
        strokeDasharray="6 10"
        strokeLinecap="round"
        className="diag-flow-stream"
      />
      <polygon points="703,207 708,217 713,207" fill="#C5A15B" className="diag-arrow" />

      {/* Row 2 connectors */}
      <g>
        <line x1="615" y1="255" x2="572" y2="255" stroke="#E9DDBF" strokeWidth="2.2" className="diag-path" />
        <line
          x1="615"
          y1="255"
          x2="572"
          y2="255"
          stroke="#C5A15B"
          strokeWidth="2.2"
          strokeDasharray="6 10"
          strokeLinecap="round"
          className="diag-flow-stream"
        />
        <polygon points="578,250 568,255 578,260" fill="#C5A15B" className="diag-arrow" />
      </g>

      <g>
        <line x1="375" y1="255" x2="335" y2="255" stroke="#E9DDBF" strokeWidth="2.2" className="diag-path" />
        <line
          x1="375"
          y1="255"
          x2="335"
          y2="255"
          stroke="#C5A15B"
          strokeWidth="2.2"
          strokeDasharray="6 10"
          strokeLinecap="round"
          className="diag-flow-stream"
        />
        <polygon points="341,250 331,255 341,260" fill="#C5A15B" className="diag-arrow" />
      </g>

      {steps.map((s) => {
        const w = s.wide ? 235 : 185;
        return (
          <g key={s.num} className="diag-node">
            <rect
              x={s.x}
              y={s.y}
              width={w}
              height="80"
              rx="4"
              fill={s.num === '07' ? '#FAF9F6' : '#FFFFFF'}
              stroke={s.num === '07' ? '#C5A15B' : '#E7E4DE'}
              strokeWidth={s.num === '07' ? '2' : '1.4'}
            />
            <text x={s.x + w - 18} y={s.y + 26} textAnchor="start" fill="#C5A15B" fontSize="12" fontWeight="700" className="tabular-nums">
              {s.num}
            </text>
            <text x={s.x + w / 2} y={s.y + 54} textAnchor="middle" fill="#191919" fontSize="13.5" fontWeight="600" className="font-display">
              {s.title}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// Slide 29: Three Chapters Link
const ThreeChaptersLinkDiagram: React.FC = () => {
  const chapters = [
    { x: 630, num: 'الفصل الأول', title: 'الخلفية النظرية والدراسات السابقة' },
    { x: 330, num: 'الفصل الثاني', title: 'الدراسة التمهيدية والمشكلة والأهداف والجدوى' },
    { x: 30, num: 'الفصل الثالث', title: 'الدراسة التفصيلية والتحليل والمتطلبات' },
  ];
  return (
    <svg viewBox="0 0 920 220" className="w-full h-full overflow-visible">
      <line x1="630" y1="110" x2="592" y2="110" stroke="#C5A15B" strokeWidth="2.2" className="diag-path" />
      <polygon points="598,104 588,110 598,116" fill="#C5A15B" className="diag-arrow" />
      <line x1="330" y1="110" x2="292" y2="110" stroke="#C5A15B" strokeWidth="2.2" className="diag-path" />
      <polygon points="298,104 288,110 298,116" fill="#C5A15B" className="diag-arrow" />

      {chapters.map((c, idx) => (
        <g key={c.num} className="diag-node">
          <rect
            x={c.x}
            y="40"
            width="260"
            height="140"
            rx="4"
            fill={idx === 2 ? '#FAF9F6' : '#FFFFFF'}
            stroke={idx === 2 ? '#C5A15B' : '#E7E4DE'}
            strokeWidth={idx === 2 ? '2' : '1.4'}
          />
          <text x={c.x + 240} y="74" textAnchor="start" fill="#C5A15B" fontSize="13" fontWeight="700" className="font-display">
            {c.num}
          </text>
          <text x={c.x + 130} y="120" textAnchor="middle" fill="#191919" fontSize="14.5" fontWeight="700" className="font-display">
            {c.title}
          </text>
        </g>
      ))}
    </svg>
  );
};

// Slide 30: Closing Convergence
const ClosingConvergenceDiagram: React.FC = () => {
  const cx = 250;
  const cy = 175;
  const radius = 132;
  const elements = ['الوثيقة', 'الأصل', 'الموقع', 'الإدارة', 'العقد', 'الإيرادات', 'المستفيدون'];

  return (
    <svg viewBox="0 0 500 350" className="w-full h-full overflow-visible">
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="none"
        stroke="#E7E4DE"
        strokeWidth="1.5"
        data-dash="5 5"
        className="diag-path"
      />
      <g className="diag-core">
        <circle cx={cx} cy={cy} r="58" fill="#FAF9F6" stroke="#C5A15B" strokeWidth="2.2" />
        <text x={cx} y={cy - 4} textAnchor="middle" fill="#191919" fontSize="14" fontWeight="700" className="font-display">
          الأصل الوقفي
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" fill="#C5A15B" fontSize="12.5" fontWeight="600" className="font-display">
          المنظومة الموحدة
        </text>
      </g>

      {elements.map((label, idx) => {
        const angle = (idx * Math.PI * 2) / elements.length - Math.PI / 2;
        const nx = cx + Math.cos(angle) * radius;
        const ny = cy + Math.sin(angle) * radius;
        const dx = Math.round(Math.cos(angle) * 32);
        const dy = Math.round(Math.sin(angle) * 32);
        return (
          <g key={label}>
            <line
              x1={cx + Math.cos(angle) * 58}
              y1={cy + Math.sin(angle) * 58}
              x2={nx}
              y2={ny}
              stroke="#D8C08D"
              strokeWidth="1.4"
              className="diag-path"
            />
            <g className="diag-scatter" data-dx={dx} data-dy={dy}>
              <rect x={nx - 48} y={ny - 18} width="96" height="36" rx="4" fill="#FFFFFF" stroke="#E7E4DE" strokeWidth="1.4" />
              <text x={nx} y={ny + 5} textAnchor="middle" fill="#191919" fontSize="12.5" fontWeight="600" className="font-display">
                {label}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};
