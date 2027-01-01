import React from 'react';
import { Trophy, Star, RefreshCw } from 'lucide-react';

interface VictoryModalProps {
    isOpen: boolean;
    playTime: number;
    ascensions: number;
    onContinue: () => void; // Continuar jogando (Modo Sem Fim)
}

export const VictoryModal: React.FC<VictoryModalProps> = ({ isOpen, playTime, ascensions, onContinue }) => {
    if (!isOpen) return null;

    const hours = Math.floor(playTime / 3600);
    const minutes = Math.floor((playTime % 3600) / 60);

    return (
        <div data-place="war" className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] duration-1000 tabular-nums">
            <div className="max-w-2xl w-full bg-stone-900 border-2 border-yellow-500 rounded p-8 text-center relative">

                <div className="absolute -top-12 left-1/2 transform -translate-x-1/2">
                    <div className="bg-yellow-500 rounded p-6">
                        <Trophy size={64} className="text-black" />
                    </div>
                </div>

                <h1 className="text-6xl font-bold text-stone-100 mt-12 mb-4">
                    VITÓRIA!
                </h1>

                <p className="text-2xl text-stone-200 mb-8 font-light">
                    Você derrotou o <span className="text-stone-200 font-bold">Núcleo do Vazio</span> e salvou o multiverso.
                </p>

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-stone-950 p-4 rounded border border-stone-700">
                        <div className="text-stone-200 text-sm mb-1">Tempo de Jogo</div>
                        <div className="text-3xl tabular-nums font-bold text-stone-100">{hours}h {minutes}m</div>
                    </div>
                    <div className="bg-stone-950 p-4 rounded border border-stone-700">
                        <div className="text-stone-200 text-sm mb-1">Ascensões</div>
                        <div className="text-3xl tabular-nums font-bold text-stone-100">{ascensions}</div>
                    </div>
                </div>

                <div className="bg-stone-900 border border-stone-700 p-6 rounded mb-8">
                    <h3 className="text-yellow-400 font-bold text-lg mb-2 flex items-center justify-center gap-2">
                        <Star size={20} /> MODO SEM FIM DESBLOQUEADO <Star size={20} />
                    </h3>
                    <p className="text-yellow-200 text-sm">
                        Você pode continuar jogando para alcançar andares mais altos, conquistar mais galáxias e atingir poder infinito.
                    </p>
                </div>

                <button
                    onClick={onContinue}
                    className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xl rounded transition-colors transform flex items-center justify-center gap-3"
                >
                    <RefreshCw size={24} />
                    CONTINUAR JORNADA INFINITA
                </button>

            </div>
        </div>
    );
};
