import React, { useState } from 'react';
import { GUILD_NAME_MAX, getGuildNameError } from '../../engine/guild';

interface GuildNameFormProps {
    initialName?: string;
    submitLabel: string;
    onSubmit: (name: string) => void;
    onCancel?: () => void;
}

export function GuildNameForm({ initialName = '', submitLabel, onSubmit, onCancel }: GuildNameFormProps) {
    const [name, setName] = useState(initialName);
    const error = getGuildNameError(name);
    const showError = error !== null && name.trim() !== '';

    return (
        <form
            className="text-left"
            onSubmit={e => {
                e.preventDefault();
                if (!error) onSubmit(name);
            }}
        >
            <label htmlFor="guild-name" className="block text-xs text-stone-400 mb-1">Nome da guilda</label>
            <input
                id="guild-name"
                value={name}
                onChange={e => setName(e.target.value)}
                maxLength={GUILD_NAME_MAX}
                autoComplete="off"
                autoFocus
                aria-invalid={showError}
                aria-describedby="guild-name-help"
                className="w-full bg-stone-950 border border-stone-700 rounded px-3 py-2 text-sm text-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600"
            />
            <p id="guild-name-help" className={`mt-1 min-h-4 text-xs ${showError ? 'text-red-400' : 'text-stone-400'}`}>
                {showError ? error : `De 3 a ${GUILD_NAME_MAX} letras. Dá para mudar depois.`}
            </p>
            <div className="mt-3 flex gap-2">
                <button
                    type="submit"
                    disabled={error !== null}
                    className="flex-1 bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed text-stone-950 text-sm font-bold px-3 py-2 rounded transition-colors"
                >
                    {submitLabel}
                </button>
                {onCancel && (
                    <button type="button" onClick={onCancel} className="border border-stone-700 hover:bg-stone-800 text-stone-300 text-sm px-3 py-2 rounded transition-colors">
                        Cancelar
                    </button>
                )}
            </div>
        </form>
    );
}
