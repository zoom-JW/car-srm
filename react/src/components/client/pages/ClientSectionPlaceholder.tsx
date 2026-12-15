import React from 'react';

interface ClientSectionPlaceholderProps {
    title: string;
    description: string;
}

export const ClientSectionPlaceholder: React.FC<ClientSectionPlaceholderProps> = ({
    title,
    description,
}) => {
    return (
        <main className="max-w-4xl mx-auto px-4 mt-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 text-center space-y-2">
                <h1 className="text-xl font-bold text-white">{title}</h1>
                <p className="text-sm text-slate-400">{description}</p>
            </div>
        </main>
    );
};
