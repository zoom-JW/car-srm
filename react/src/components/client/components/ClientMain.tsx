import { ClientsCar } from './ClientsCar';
import { ClientCarOverview } from './ClientCarOverview';
import { ClientWorkerChat } from './ClientWorkerChat';
import { ClientSosButton } from './ClientSosButton';

export const ClientMain = () => {
    return (
        <main className="max-w-5xl mx-auto px-4 mt-6 space-y-6">
            <ClientsCar />
            <ClientCarOverview />
            <ClientWorkerChat />
            <ClientSosButton />
        </main>
    );
};
