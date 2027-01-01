import React from 'react';
import { FactoryReport } from '../industry/FactoryReport';
import type { IndustryOfflineReport } from '../../engine/industryProgress';

interface OfflineModalProps {
    offlineGains: string | null;
    factoryReport?: IndustryOfflineReport | null;
    onClose: () => void;
}

export const OfflineModal: React.FC<OfflineModalProps> = ({ offlineGains, factoryReport, onClose }) => {
    if (!offlineGains) return null;

    return (
        <div data-place="book" className="absolute inset-0 z-50 flex items-center justify-center bg-stone-950">
            <div className="bg-stone-800 border-2 border-yellow-500 p-6 rounded max-w-sm text-center">
                <h2 className="text-2xl text-stone-100 mb-4 font-bold">BEM-VINDO DE VOLTA!</h2>
                <div className="text-stone-100 whitespace-pre-line mb-6 tabular-nums text-sm">{offlineGains}</div>
                {factoryReport && <FactoryReport report={factoryReport} />}
                <button onClick={onClose} className="btn-retro bg-amber-600 px-6 py-2 rounded text-stone-950 hover:bg-amber-500 w-full">INCRÍVEL!</button>
            </div>
        </div>
    );
};
