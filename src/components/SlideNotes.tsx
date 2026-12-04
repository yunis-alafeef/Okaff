import React from 'react';

interface SlideNotesProps {
  slideNumber: number;
  notes: string;
}

export const SlideNotes: React.FC<SlideNotesProps> = ({ slideNumber, notes }) => {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-emerald">
        ملاحظات المتحدث · الشريحة {String(slideNumber).padStart(2, '0')}
      </p>
      <div className="border border-hairline bg-pearl p-4">
        <p className="text-sm leading-loose text-charcoal">{notes}</p>
      </div>
    </div>
  );
};
