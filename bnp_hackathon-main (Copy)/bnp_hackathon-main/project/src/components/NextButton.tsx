import React from 'react';

interface NextButtonProps {
  onClick?: () => void;
  label?: string;
}

export default function NextButton({ onClick, label = 'Next' }: NextButtonProps) {
  return (
    <div className="mt-6 flex justify-end">
      <button
        onClick={onClick}
        className="px-6 py-2 rounded-lg text-white font-semibold transition-all hover:shadow-lg"
        style={{ background: 'linear-gradient(135deg, #007C5C 0%, #00A388 100%)' }}
      >
        {label}
      </button>
    </div>
  );
}
