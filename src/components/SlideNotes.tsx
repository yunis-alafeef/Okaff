import React from 'react';

interface SlideNotesProps {
  slideNumber: number;
  notes: string;
}

export const SlideNotes: React.FC<SlideNotesProps> = ({ slideNumber, notes }) => {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-[#737373]">
        ملاحظات المتحدث · الشريحة {String(slideNumber).padStart(2, '0')}
      </p>
      <div className="border border-[#E7E4DE] bg-[#FAF9F6] p-4">
        <p className="text-sm leading-loose text-[#191919]">{notes}</p>
      </div>
    </div>
  );
};
