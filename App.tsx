import React, { useState, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { LoadingSpinner } from './components/LoadingSpinner';
import { editImage } from './services/geminiService';

// Icons
const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
    </svg>
);
const WandIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.5 1.591L5.22 15.75l-.002.002a2.25 2.25 0 01-3.182 0l-1.9-1.9a2.25 2.25 0 010-3.182l5.404-5.404a2.25 2.25 0 011.591-.5zM21.75 12.75l-5.404-5.404a2.25 2.25 0 00-1.591-.5s-1.875-.025-3.182 1.282-1.282 3.182-1.282 3.182a2.25 2.25 0 00.5 1.591l3.588 3.588a2.25 2.25 0 003.182 0l1.9-1.9a2.25 2.25 0 000-3.182z" />
    </svg>
);

const GenerateIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.562L16.25 21.75l-.648-1.188a2.25 2.25 0 01-1.423-1.423L13.125 18l1.188-.648a2.25 2.25 0 011.423-1.423L16.25 15l.648 1.188a2.25 2.25 0 011.423 1.423L19.375 18l-1.188.648a2.25 2.25 0 01-1.423 1.423z" />
    </svg>
);


const App: React.FC = () => {
    const [image, setImage] = useState<{ file: File; base64: string; url: string } | null>(null);
    const [editedImage, setEditedImage] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const resetState = () => {
        setImage(null);
        setEditedImage(null);
        setPrompt('');
        setError('');
        setIsLoading(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleFileChange = useCallback(async (files: FileList | null) => {
        if (!files || files.length === 0) return;
        const file = files[0];
        if (!file.type.startsWith('image/')) {
            setError('Por favor, selecione um arquivo de imagem.');
            return;
        }
        resetState();
        try {
            const base64 = await fileToBase64(file);
            setImage({
                file,
                base64,
                url: URL.createObjectURL(file),
            });
        } catch (e) {
            setError('Não foi possível ler o arquivo de imagem.');
            console.error(e);
        }
    }, []);
    
    const fileToBase64 = (file: File): Promise<string> =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = (error) => reject(error);
    });

    const executeEdit = useCallback(async (editPrompt: string) => {
        if (!image) return;
        setIsLoading(true);
        setError('');
        setEditedImage(null);
        try {
            const resultBase64 = await editImage(editPrompt, image.base64, image.file.type);
            setEditedImage(`data:${image.file.type};base64,${resultBase64}`);
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'Ocorreu um erro desconhecido.';
            setError(`Falha ao editar a imagem: ${errorMessage}`);
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }, [image]);

    const handleRemoveBackground = useCallback(() => {
        executeEdit("Remova o fundo da imagem, mantendo o objeto principal em foco com alta qualidade. O fundo deve ser transparente.");
    }, [executeEdit]);

    const handlePromptSubmit = useCallback(() => {
        if (!prompt.trim()) {
            setError("Por favor, insira um prompt de edição.");
            return;
        }
        executeEdit(prompt);
    }, [prompt, executeEdit]);
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          if (!isLoading) {
            handlePromptSubmit();
          }
        }
    };


    const Uploader = () => (
        <div 
            className="w-full h-80 border-2 border-dashed border-gray-600 rounded-2xl flex flex-col items-center justify-center text-gray-400 hover:border-indigo-500 hover:bg-gray-800/50 transition-all duration-300 cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files);
            }}
        >
            <UploadIcon className="w-16 h-16 mb-4 text-gray-500" />
            <p className="text-lg font-semibold">Clique para carregar uma imagem</p>
            <p className="text-sm">ou arraste e solte aqui</p>
            <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => handleFileChange(e.target.files)}
                className="hidden"
                accept="image/*"
            />
        </div>
    );

    const ImageEditor = () => (
        <div className="flex flex-col lg:flex-row gap-6">
            <div className="lg:w-1/2 w-full relative">
                <p className="text-center mb-2 text-sm text-gray-400">{editedImage ? 'Imagem Editada' : 'Imagem Original'}</p>
                <div className="aspect-square w-full bg-gray-900 rounded-xl overflow-hidden ring-1 ring-gray-700">
                    <img src={editedImage || image!.url} alt={editedImage ? 'Edited' : 'Original'} className="w-full h-full object-contain" />
                </div>
                {isLoading && (
                    <div className="absolute inset-0 bg-gray-900/80 flex flex-col items-center justify-center rounded-xl backdrop-blur-sm">
                        <LoadingSpinner />
                        <p className="mt-4 text-gray-300">Editando imagem...</p>
                    </div>
                )}
            </div>

            <div className="lg:w-1/2 w-full flex flex-col gap-4">
                <button
                    onClick={handleRemoveBackground}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-900 disabled:cursor-not-allowed disabled:text-gray-400 transition-all duration-300"
                >
                    <WandIcon className="w-5 h-5" />
                    Remover Fundo
                </button>
                <div className="flex flex-col gap-2">
                    <label htmlFor="prompt-input" className="text-sm font-medium text-gray-300">Ou use um prompt para uma edição específica:</label>
                    <textarea
                        id="prompt-input"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ex: adicione um chapéu de pirata na pessoa..."
                        className="w-full h-24 p-3 bg-gray-700/50 border border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 placeholder-gray-500"
                        disabled={isLoading}
                    />
                </div>
                 <button
                    onClick={handlePromptSubmit}
                    disabled={isLoading || !prompt.trim()}
                    className="w-full flex items-center justify-center gap-2 bg-cyan-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-cyan-700 disabled:bg-cyan-900 disabled:cursor-not-allowed disabled:text-gray-400 transition-all duration-300"
                >
                   <GenerateIcon className="w-5 h-5"/> Gerar Edição
                </button>
                <div className="border-t border-gray-700 pt-4 flex gap-4">
                     {editedImage && (
                        <a
                            href={editedImage}
                            download={`edited-${image?.file.name}`}
                            className="flex-1 text-center bg-green-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-green-700 transition-all duration-300"
                        >
                            Baixar Imagem
                        </a>
                    )}
                    <button onClick={resetState} className="flex-1 bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-gray-700 transition-all duration-300">
                        Recomeçar
                    </button>
                </div>
            </div>
        </div>
    );


    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col font-sans">
            <Header />
            <main className="flex-grow container mx-auto p-4 flex flex-col">
                <div className="w-full max-w-4xl mx-auto bg-gray-800/50 rounded-2xl shadow-2xl backdrop-blur-sm p-6 md:p-8">
                    {image ? <ImageEditor /> : <Uploader />}
                    {error && <div className="mt-4 text-red-400 bg-red-900/50 p-3 rounded-lg text-center">{error}</div>}
                </div>
            </main>
            <footer className="text-center p-4 text-gray-500 text-sm">
                <p>Criado com React, TypeScript, Tailwind CSS e a API Gemini.</p>
            </footer>
        </div>
    );
};

export default App;
