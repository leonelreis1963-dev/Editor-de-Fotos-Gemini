
import React from 'react';
import { LoadingSpinner } from './LoadingSpinner';

interface ResponseDisplayProps {
  isLoading: boolean;
  result: string;
}

export const ResponseDisplay: React.FC<ResponseDisplayProps> = ({ isLoading, result }) => {
  return (
    <div className="mt-6 flex-grow flex flex-col">
      <h2 className="text-lg font-medium text-gray-300 mb-2">Resposta da IA</h2>
      <div className="flex-grow w-full bg-gray-900/70 border border-gray-700 rounded-lg p-4 overflow-y-auto min-h-[200px] flex items-center justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center gap-2 text-gray-400">
            <LoadingSpinner />
            <span>Aguardando a magia acontecer...</span>
          </div>
        ) : result ? (
          <p className="whitespace-pre-wrap text-gray-300 w-full self-start">{result}</p>
        ) : (
          <p className="text-gray-500">O conteúdo gerado aparecerá aqui.</p>
        )}
      </div>
    </div>
  );
};
