import React, { useState } from 'react';
import { Book, X } from 'lucide-react';

interface HelpModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
    const [tab, setTab] = useState<'basics' | 'advanced' | 'automation'>('basics');
    if (!isOpen) return null;

    return (
        <div data-place="book" className="absolute inset-0 z-50 flex items-center justify-center bg-stone-950">
            <div className="bg-stone-900 border-2 border-yellow-500 w-full max-w-2xl h-[80vh] p-6 rounded relative flex flex-col">
                <button aria-label="Fechar" onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100"><X size={16} aria-hidden /></button>
                <h2 className="text-stone-100 text-2xl font-bold mb-4 flex items-center justify-center gap-2"><Book /> GUIA DO AVENTUREIRO</h2>

                <div className="flex gap-2 mb-4 justify-center">
                    <button onClick={() => setTab('basics')} className={`px-4 py-2 rounded ${tab === 'basics' ? 'bg-yellow-600' : 'bg-stone-700'}`}>Básico</button>
                    <button onClick={() => setTab('advanced')} className={`px-4 py-2 rounded ${tab === 'advanced' ? 'bg-yellow-600' : 'bg-stone-700'}`}>Avançado</button>
                    <button onClick={() => setTab('automation')} className={`px-4 py-2 rounded ${tab === 'automation' ? 'bg-yellow-600' : 'bg-stone-700'}`}>Automação</button>
                </div>

                <div className="flex-1 overflow-y-auto text-stone-300 space-y-4 pr-2">
                    {tab === 'basics' && (
                        <>
                            <h3 className="text-stone-100 font-bold text-lg border-b border-stone-600 pb-1">Começando</h3>
                            <p>Seu objetivo é derrotar Chefes e subir de Nível. Os heróis lutam automaticamente.</p>
                            <p>Gaste <strong className="text-yellow-400">Ouro</strong> para Invocar novos heróis na Taverna.</p>
                            <p>Colete <strong className="text-stone-200">Almas</strong> derrotando inimigos. Gaste Almas na Loja (Ícone de Fantasma) para comprar Talentos.</p>
                        </>
                    )}
                    {tab === 'advanced' && (
                        <>
                            <h3 className="text-stone-100 font-bold text-lg border-b border-stone-600 pb-1">Renascer e Ascender</h3>
                            <p><strong className="text-stone-200">Renascer</strong> reinicia Ouro, itens, Vila, Torre e níveis em troca de Almas, gastas na Árvore Eterna. Vale a pena quando a subida trava.</p>
                            <p><strong className="text-stone-200">Ascender</strong>, a partir do Andar 100, reinicia também as Almas e a Árvore em troca de Divindade, Matéria do Vazio e uma Doutrina.</p>
                            <p>Use Divindade para desbloquear Constelações no Mapa Estelar.</p>
                            <h3 className="text-stone-100 font-bold text-lg border-b border-stone-600 pb-1 mt-4">A Forja</h3>
                            <p>Atribua heróis à Mineração para coletar minério. Use minério para melhorar permanentemente os slots de equipamento.</p>
                        </>
                    )}
                    {tab === 'automation' && (
                        <>
                            <h3 className="text-stone-100 font-bold text-lg border-b border-stone-600 pb-1">Automação de Luz Estelar</h3>
                            <p>Desbloqueie poderosas automações no Menu de Luz Estelar (Ícone de Engrenagem/Configurações).</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li><strong>Scanner Bot:</strong> Equipa automaticamente itens melhores.</li>
                                <li><strong>Auto-Taverna:</strong> Contrata heróis quando acessível.</li>
                                <li><strong>Protocolo Lázaro:</strong> Revive automaticamente heróis mortos.</li>
                                <li><strong>Mestre de Missões:</strong> Reivindica missões automaticamente.</li>
                            </ul>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
