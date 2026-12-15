import React from 'react';
import { Outlet } from 'react-router-dom';

import { ClientHeader } from '../components/ClientHeader';

export const ClientGarageScreen: React.FC = () => {
    return (
        <div className="min-h-screen bg-[#0F172A] text-slate-100 font-sans antialiased pb-20 md:pb-12">
            <ClientHeader />
            <Outlet />
        </div>
    );
};
