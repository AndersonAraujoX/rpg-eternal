import React, { useEffect, useRef } from 'react';
import type { LogEntry } from '../../engine/types';
import { Scroll, X } from 'lucide-react';

interface LogModalProps {
    isOpen: boolean;
    onClose: () => void;
    logs: LogEntry[];
}

export const LogModal: React.FC<LogModalProps> = ({ isOpen, onClose, logs }) => {
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [isOpen, logs]);

    if (!isOpen) return null;

    return (
        <div data-place="book" className="absolute inset-0 z-50 flex items-center justify-center bg-stone-950">
            <div className="bg-stone-900 border-2 border-stone-600 w-full max-w-lg h-[80vh] p-4 rounded flex flex-col relative">
                <button aria-label="Fechar" onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100"><X size={16} aria-hidden /></button>
                <h2 className="text-xl font-bold text-stone-100 mb-4 flex items-center gap-2">
                    <Scroll size={20} /> HISTÓRICO DE COMBATE
                </h2>

                <div className="flex-1 overflow-y-auto tabular-nums text-xs space-y-1 p-2 bg-stone-950 rounded border border-stone-700">
                    {logs.map((log) => (
                        <div key={log.id} className={`${log.type === 'damage' ? 'text-red-400' :
                            log.type === 'heal' ? 'text-emerald-400' :
                                log.type === 'death' ? 'text-stone-400' :
                                    log.type === 'craft' ? 'text-stone-200' :
                                        log.type === 'achievement' ? 'text-yellow-400 font-bold' :
                                            'text-stone-300'
                            }`}>
                            <span className="opacity-50 text-[10px] mr-2">[{log.id.substring(2, 6)}]</span>
                            {log.message}
                        </div>
                    ))}
                    <div ref={endRef} />
                </div>
            </div>
        </div>
    );
};
