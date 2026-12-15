export interface WorkerProfileOption {
    id: string;
    name: string;
    specialization: string;
    bay: string;
    avatar: string;
}

export interface CarBrandModels {
    brand: string;
    models: string[];
}

export type WorkerTaskStatus = 'WAITING' | 'IN_PROGRESS' | 'DONE';

export interface WorkerTask {
    id: string;
    date: string; // YYYY-MM-DD
    timeSlot: string;
    clientName: string;
    carBrand: string;
    carModel: string;
    licensePlate: string;
    title: string;
    services: string[];
    status: WorkerTaskStatus;
    assignedWorkerId: string;
}

export type WarehousePartCategory = 'BRAKES' | 'FILTERS' | 'OIL' | 'CONSUMABLES';

export interface WorkerWarehousePart {
    id: string;
    article: string;
    name: string;
    category: WarehousePartCategory;
    categoryLabel: string;
    carBrand: string; // 'ALL' или конкретная марка
    compatibleModels: string[]; // ['ALL'] или модели
    stockQty: number;
    minStock: number;
    price: number;
    specs: string;
    image: string;
}

const formatOffsetDate = (offsetDays: number): string => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

export const mockWorkersList: WorkerProfileOption[] = [
    {
        id: 'usr-worker-01',
        name: 'Иван Сергеев',
        specialization: 'Старший автомеханик / EV',
        bay: 'Пост №2',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    },
    {
        id: 'usr-worker-02',
        name: 'Дмитрий Козлов',
        specialization: 'Мастер ДВС и ходовой',
        bay: 'Пост №1',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    },
    {
        id: 'usr-worker-03',
        name: 'Алексей Петров',
        specialization: 'Диагност-электрик',
        bay: 'Пост №3',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    },
];

// Справочник марок и моделей (позже выкачивается из БД)
export const CAR_BRANDS_AND_MODELS: CarBrandModels[] = [
    { brand: 'Mercedes-Benz', models: ['E-Class (W213)', 'GLC 250'] },
    { brand: 'BMW', models: ['X5 (G05)', '5 Series (G30)'] },
    { brand: 'Audi', models: ['A6 Allroad', 'Q7'] },
    { brand: 'Tesla', models: ['Model Y', 'Model 3'] },
    { brand: 'Volkswagen', models: ['Tiguan', 'Passat B8'] },
];

export const mockWorkerTasks: WorkerTask[] = [
    {
        id: 'wt-101',
        date: formatOffsetDate(-2),
        timeSlot: '10:00',
        clientName: 'Андрей М.',
        carBrand: 'Audi',
        carModel: 'A6 Allroad',
        licensePlate: 'C C 777',
        title: 'Плановое ТО и замена фильтров',
        services: ['Замена масла ДВС', 'Замена масляного и воздушного фильтров'],
        status: 'DONE',
        assignedWorkerId: 'usr-worker-01',
    },
    {
        id: 'wt-102',
        date: formatOffsetDate(-1),
        timeSlot: '14:00',
        clientName: 'Сергей В.',
        carBrand: 'BMW',
        carModel: 'X5 (G05)',
        licensePlate: 'K BM 555',
        title: 'Замена передних тормозных колодок',
        services: ['Замена передних колодок', 'Профилактика суппортов'],
        status: 'DONE',
        assignedWorkerId: 'usr-worker-01',
    },
    {
        id: 'wt-103',
        date: formatOffsetDate(0),
        timeSlot: '09:30',
        clientName: 'Андрей М.',
        carBrand: 'Tesla',
        carModel: 'Model Y',
        licensePlate: 'C AB 123',
        title: 'Диагностика EV + тормозная жидкость',
        services: ['Компьютерная диагностика батареи', 'Замена DOT 4 HP'],
        status: 'IN_PROGRESS',
        assignedWorkerId: 'usr-worker-01',
    },
    {
        id: 'wt-104',
        date: formatOffsetDate(0),
        timeSlot: '13:00',
        clientName: 'Елена К.',
        carBrand: 'Mercedes-Benz',
        carModel: 'GLC 250',
        licensePlate: 'C MB 250',
        title: 'Замена масла и салонного фильтра',
        services: ['Замена масла 5W-30', 'Замена угольного фильтра салона'],
        status: 'WAITING',
        assignedWorkerId: 'usr-worker-01',
    },
    {
        id: 'wt-105',
        date: formatOffsetDate(1),
        timeSlot: '11:00',
        clientName: 'Максим Р.',
        carBrand: 'Volkswagen',
        carModel: 'Tiguan',
        licensePlate: 'C VW 890',
        title: 'Диагностика ходовой и замена колодок',
        services: ['Осмотр подвески', 'Замена задних тормозных колодок'],
        status: 'WAITING',
        assignedWorkerId: 'usr-worker-01',
    },
    {
        id: 'wt-106',
        date: formatOffsetDate(3),
        timeSlot: '15:00',
        clientName: 'Олег Д.',
        carBrand: 'Mercedes-Benz',
        carModel: 'E-Class (W213)',
        licensePlate: 'C E 213',
        title: 'Комплексное ТО 60 000 км',
        services: ['Масло ДВС + 3 фильтра', 'Проверка тормозной системы'],
        status: 'WAITING',
        assignedWorkerId: 'usr-worker-01',
    },
];

export const mockWarehouseParts: WorkerWarehousePart[] = [
    {
        id: 'part-brk-01',
        article: 'BRM-P85144',
        name: 'Передние тормозные колодки Brembo EV',
        category: 'BRAKES',
        categoryLabel: 'Тормозная система',
        carBrand: 'Tesla',
        compatibleModels: ['Model Y', 'Model 3'],
        stockQty: 2,
        minStock: 4,
        price: 1850,
        specs: 'Керамический состав, датчик износа в комплекте',
        image: 'https://images.unsplash.com/photo-1600706432520-22c92e742e97?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'part-brk-02',
        article: 'ATE-130460',
        name: 'Колодки тормозные передние ATE Ceramic',
        category: 'BRAKES',
        categoryLabel: 'Тормозная система',
        carBrand: 'Mercedes-Benz',
        compatibleModels: ['E-Class (W213)', 'GLC 250'],
        stockQty: 6,
        minStock: 3,
        price: 2150,
        specs: 'Низкий уровень пыли, усиленное торможение',
        image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'part-brk-03',
        article: 'TRW-GDB2114',
        name: 'Колодки тормозные задние TRW',
        category: 'BRAKES',
        categoryLabel: 'Тормозная система',
        carBrand: 'Volkswagen',
        compatibleModels: ['Tiguan', 'Passat B8'],
        stockQty: 1,
        minStock: 4,
        price: 1180,
        specs: 'Покрытие COTEC для быстрой притирки',
        image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'part-flt-01',
        article: 'MANN-HU7029Z',
        name: 'Фильтр масляный MANN-FILTER HU 7029 z',
        category: 'FILTERS',
        categoryLabel: 'Фильтры',
        carBrand: 'Audi',
        compatibleModels: ['A6 Allroad', 'Q7'],
        stockQty: 8,
        minStock: 4,
        price: 390,
        specs: 'Для двигателей 3.0 TDI с уплотнительными кольцами',
        image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'part-flt-02',
        article: 'MAHLE-LX3542',
        name: 'Фильтр воздушный Mahle Original',
        category: 'FILTERS',
        categoryLabel: 'Фильтры',
        carBrand: 'BMW',
        compatibleModels: ['X5 (G05)', '5 Series (G30)'],
        stockQty: 2,
        minStock: 3,
        price: 680,
        specs: 'Повышенная пылеёмкость, защита турбонаддува',
        image: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'part-flt-03',
        article: 'TSL-HEPA-02',
        name: 'Салонный HEPA-фильтр Tesla (2 шт.)',
        category: 'FILTERS',
        categoryLabel: 'Фильтры',
        carBrand: 'Tesla',
        compatibleModels: ['Model Y', 'Model 3'],
        stockQty: 0,
        minStock: 3,
        price: 850,
        specs: 'Угольный слой + фильтрация PM2.5',
        image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'part-oil-01',
        article: 'LM-4200-5L',
        name: 'Масло моторное Liqui Moly Top Tec 4200 5W-30 (5L)',
        category: 'OIL',
        categoryLabel: 'Масла и жидкости',
        carBrand: 'Audi',
        compatibleModels: ['A6 Allroad', 'Q7'],
        stockQty: 5,
        minStock: 4,
        price: 1250,
        specs: 'Допуск VW 504 00 / 507 00, синтетика',
        image: 'https://images.unsplash.com/photo-1615900119311-e6b948796851?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'part-oil-02',
        article: 'MB-22952-5L',
        name: 'Масло оригинальное Mercedes-Benz 229.52 5W-30 (5L)',
        category: 'OIL',
        categoryLabel: 'Масла и жидкости',
        carBrand: 'Mercedes-Benz',
        compatibleModels: ['E-Class (W213)', 'GLC 250'],
        stockQty: 3,
        minStock: 5,
        price: 1490,
        specs: 'Допуск MB 229.52 для дизельных и бензиновых ДВС',
        image: 'https://images.unsplash.com/photo-1635784063388-1ff609731d7d?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'part-cns-01',
        article: 'NGK-94968',
        name: 'Свечи зажигания NGK Laser Iridium (комплект 4 шт.)',
        category: 'CONSUMABLES',
        categoryLabel: 'Расходники ТО',
        carBrand: 'BMW',
        compatibleModels: ['5 Series (G30)', 'X5 (G05)'],
        stockQty: 4,
        minStock: 4,
        price: 1620,
        specs: 'Иридиевый электрод, ресурс до 60 000 км',
        image: 'https://images.unsplash.com/photo-1527383418406-f85a3b146499?auto=format&fit=crop&w=400&q=80',
    },
];
