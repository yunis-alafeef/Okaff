import React from 'react';
import { usePresentation } from '../context/PresentationContext';
import { SlideCanvas } from './SlideCanvas';

export const PrintDeckView: React.FC = () => {
  const {
    slides,
    sections,
    team,
    previousStudies,
    assets,
    getSpeakerNameForSection,
  } = usePresentation();

  return (
    <div className="print-only-deck hidden">
      {slides.map((slide) => {
        const section =
          sections.find((s) => s.id === slide.sectionId) ?? sections[0];
        return (
          <div key={slide.id} className="print-slide-page">
            <SlideCanvas
              slide={slide}
              section={section}
              team={team}
              speakerName={getSpeakerNameForSection(section)}
              reducedMotion
              previousStudies={previousStudies}
              assets={assets}
            />
          </div>
        );
      })}
    </div>
  );
};
