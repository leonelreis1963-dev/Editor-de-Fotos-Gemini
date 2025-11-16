import React from 'react';

const SparkleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 2L9 9l-7 3 7 3 3 7 3-7 7-3-7-3z" />
  </svg>
);


export const Header: React.FC = () => {
  return (
    <header className="p-4 md:p-6 text-center">
        <div className="inline-flex items-center gap-3">
             <SparkleIcon className="w-8 h-8 text-indigo-400" />
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-300 text-transparent bg-clip-text">
                Editor de Fotos IA Gemini
            </h1>
        </div>
      <p className="mt-2 text-md md:text-lg text-gray-400">
        Remova fundos e edite imagens com o poder da IA
      </p>
    </header>
  );
};
