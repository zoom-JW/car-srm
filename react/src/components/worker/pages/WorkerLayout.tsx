import React from 'react';
import { Outlet } from 'react-router-dom';
import { WorkerHeader } from '../components/WorkerHeader';

export const WorkerLayout: React.FC = () => {
    return (
        <div className="min-h-screen bg-[#0F172A] text-slate-100 font-sans antialiased pb-20 md:pb-12">
            <WorkerHeader />
            <Outlet />
        </div>
    );
};
