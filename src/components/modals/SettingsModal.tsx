import { combatSound, type CombatSoundMode } from '../../engine/combatSound';
import React from 'react';
import { Settings, Download, Upload, RotateCcw, X } from 'lucide-react';
import type { GameActions } from '../../engine/types';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    actions: GameActions;
    autoSellRarity: 'none' | 'common' | 'rare';
    autoSellUnlocked?: boolean;
    autoFeedPets?: boolean;
    theme: string;
    importString: string;
    setImportString: (value: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, actions, autoSellRarity, autoSellUnlocked = false, autoFeedPets = false, theme, importString, setImportString }) => {
    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-stone-950">
            <div className="bg-stone-800 border-2 border-stone-500 w-full max-w-md p-6 rounded text-center relative">
                <button aria-label="Fechar" onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100"><X size={16} aria-hidden /></button>
                <h2 className="text-2xl font-bold text-stone-100 mb-4 flex items-center justify-center gap-2"><Settings /> CONFIGURAÇÕES</h2>

                <div className="space-y-4">
                    <div className="bg-stone-700 p-2 rounded text-left">
                        <label htmlFor="combat-sound" className="text-xs text-stone-400 block mb-1">Sons do Combate</label>
                        <select
                            id="combat-sound"
                            defaultValue={combatSound.getMode()}
                            onChange={(e) => combatSound.setMode(e.target.value as CombatSoundMode)}
                            className="w-full bg-stone-950 text-stone-100 p-2 rounded border border-stone-600"
                        >
                            <option value="all">Todos</option>
                            <option value="key">Só os importantes (sem golpes)</option>
                            <option value="off">Desligados</option>
                        </select>
                    </div>

                    <div className="bg-stone-700 p-2 rounded text-left">
                        <label className="text-xs text-stone-400 block mb-1">Tema da Interface</label>
                        <select
                            value={theme}
                            onChange={(e) => actions.setTheme(e.target.value)}
                            className="w-full bg-stone-950 text-stone-100 p-2 rounded border border-stone-600"
                        >
                            <option value="default">Padrão (Clássico)</option>
                            <option value="midnight">Meia-Noite (Azul)</option>
                            <option value="forest">Floresta (Verde)</option>
                            <option value="crimson">Carmesim (Vermelho)</option>
                            <option value="void">Vazio (Roxo)</option>
                        </select>
                    </div>

                    <div className="bg-stone-700 p-2 rounded text-left">
                        <label className="text-xs text-stone-400 block mb-1">Venda automática de saque{autoSellUnlocked ? '' : ' (requer Reciclador, em Luz Estelar)'}</label>
                        <select
                            value={autoSellUnlocked ? autoSellRarity : 'none'}
                            disabled={!autoSellUnlocked}
                            onChange={(e) => actions.setAutoSellRarity(e.target.value as 'none' | 'common' | 'rare')}
                            className="w-full bg-stone-950 text-stone-100 p-2 rounded border border-stone-600"
                        >
                            <option value="none">Guardar Tudo</option>
                            <option value="common">Auto-Vender Comum</option>
                            <option value="rare">Auto-Vender até Raro</option>
                        </select>
                    </div>

                    <div className="bg-stone-700 p-3 rounded text-left flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-stone-100 block">Alimentação Automática de Pets</span>
                            <span className="text-[10px] text-stone-400 block">Consome 100 Ouro/s para subir nível dos mascotes</span>
                        </div>
                        <button
                            onClick={() => actions.toggleAutoFeedPets ? actions.toggleAutoFeedPets() : actions.setAutoFeedPets && actions.setAutoFeedPets(!autoFeedPets)}
                            className={`px-3 py-1 rounded text-xs font-bold transition-colors border ${
                                autoFeedPets
                                    ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500'
                                    : 'bg-stone-800 hover:bg-stone-600 text-stone-400 border-stone-600'
                            }`}
                        >
                            {autoFeedPets ? 'LIGADO' : 'DESLIGADO'}
                        </button>
                    </div>

                    <button onClick={() => { navigator.clipboard.writeText(actions.exportSave()); alert("Progresso copiado para a área de transferência!"); }} className="btn-retro bg-amber-600 text-stone-950 w-full py-3 flex items-center justify-center gap-2">
                        <Download size={16} /> EXPORTAR PROGRESSO
                    </button>

                    <div className="flex gap-2">
                        <input type="text" placeholder="Cole o código de progresso..." className="bg-stone-900 border border-stone-600 text-stone-100 px-2 py-1 flex-1 rounded text-xs" value={importString} onChange={e => setImportString(e.target.value)} />
                        <button onClick={() => actions.importSave(importString)} className="btn-retro bg-amber-600 text-stone-950 px-4 py-1 rounded flex items-center gap-1">
                            <Upload size={16} /> IMPORTAR
                        </button>
                    </div>

                    <button onClick={() => { if (confirm("Tem certeza? Isso apaga tudo.")) actions.resetSave(); }} className="btn-retro bg-red-600 text-stone-100 w-full py-2 flex items-center justify-center gap-2 mt-8 opacity-70 hover:opacity-100">
                        <RotateCcw size={16} /> RESETAR JOGO
                    </button>
                </div>
            </div>
        </div>
    );
};
