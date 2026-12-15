// src/data/clientStoreData.ts

export type StoreCategory =
    | 'OIL_FLUIDS'
    | 'FILTERS'
    | 'AUTO_CHEMISTRY'
    | 'CLOTHS_WAX';

export interface ClientStoreItem {
    id: string;
    name: string;
    category: StoreCategory;
    categoryLabel: string;
    price: number;
    inStock: boolean;
    compatibleCars: string[]; // ID авто из гаража (например, 'car-01', 'car-02') или ['ALL']
    compatibilityNote: string;
    specs: string;
    image: string;
}

export const clientStoreProducts: ClientStoreItem[] = [
    // ==========================================
    // 1. МАСЛА И ТЕХНИЧЕСКИЕ ЖИДКОСТИ (5 шт.)
    // ==========================================
    {
        id: 'prod-oil-01',
        name: 'Liqui Moly Top Tec 4200 5W-30 (5L)',
        category: 'OIL_FLUIDS',
        categoryLabel: 'Масла и жидкости',
        price: 1250,
        inStock: true,
        compatibleCars: ['car-02'], // Audi A6 Allroad
        compatibilityNote: 'Для дизельных и бензиновых ДВС (Audi / VW)',
        specs: 'Синтетическое, допуск VW 504 00 / 507 00, канистра 5 л',
        image: 'https://images.unsplash.com/photo-1615900119311-e6b948796851?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-oil-02',
        name: 'Охлаждающая жидкость HEPU G12+ Розовый (1.5L)',
        category: 'OIL_FLUIDS',
        categoryLabel: 'Масла и жидкости',
        price: 280,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Универсальный концентрат антифриза',
        specs: 'Защита системы охлаждения до -40°C, без силикатов',
        image: 'https://images.unsplash.com/photo-1527383418406-f85a3b146499?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-oil-03',
        name: 'Тормозная жидкость Bosch DOT 4 HP (1L)',
        category: 'OIL_FLUIDS',
        categoryLabel: 'Масла и жидкости',
        price: 320,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Совместима с EV и современными системами ABS/ESP',
        specs: 'Низкая вязкость, высокая температура кипения',
        image: 'https://images.unsplash.com/photo-1635784063388-1ff609731d7d?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-oil-04',
        name: 'Омыватель стекла зимний Sonax Xtreme -20°C (4L)',
        category: 'OIL_FLUIDS',
        categoryLabel: 'Масла и жидкости',
        price: 240,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Безопасен для поликарбонатных фар и датчиков',
        specs: 'Готовый раствор с эффектом антилёд, цитрусовый аромат',
        image: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-oil-05',
        name: 'Дистиллированная вода для АКБ и систем охлаждения (5L)',
        category: 'OIL_FLUIDS',
        categoryLabel: 'Масла и жидкости',
        price: 75,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Для разбавления концентратов антифриза',
        specs: 'Высшая степень очистки, без примесей и солей',
        image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=400&q=80',
    },

    // ==========================================
    // 2. ФИЛЬТРЫ (4 шт.)
    // ==========================================
    {
        id: 'prod-flt-01',
        name: 'Салонный HEPA-фильтр Tesla (Комплект 2 шт.)',
        category: 'FILTERS',
        categoryLabel: 'Фильтры',
        price: 850,
        inStock: true,
        compatibleCars: ['car-01'], // Tesla Model Y
        compatibilityNote: 'Специально для Tesla Model Y / Model 3',
        specs: 'Угольный слой + фильтрация мелких частиц PM2.5',
        image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-flt-02',
        name: 'Фильтр масляный MANN-FILTER HU 7029 z',
        category: 'FILTERS',
        categoryLabel: 'Фильтры',
        price: 390,
        inStock: true,
        compatibleCars: ['car-02'], // Audi A6 Allroad
        compatibilityNote: 'Для двигателей 3.0 TDI (Audi / VW)',
        specs: 'В комплекте с уплотнительными кольцами',
        image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-flt-03',
        name: 'Воздушный фильтр двигателя Mahle Original',
        category: 'FILTERS',
        categoryLabel: 'Фильтры',
        price: 520,
        inStock: true,
        compatibleCars: ['car-02'], // Audi A6 Allroad
        compatibilityNote: 'Подходит для Audi A6 (C7/C8)',
        specs: 'Повышенная пылеемкость, защита турбины',
        image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-flt-04',
        name: 'Антибактериальный фильтр салона Bosch Filter+',
        category: 'FILTERS',
        categoryLabel: 'Фильтры',
        price: 460,
        inStock: false,
        compatibleCars: ['car-02'], // Audi A6 Allroad
        compatibilityNote: 'Для Audi A6 Allroad',
        specs: 'Нейтрализация аллергенов, бактерий и выхлопных газов',
        image: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=400&q=80',
    },

    // ==========================================
    // 3. ВОСК И АВТОХИМИЯ (5 шт.)
    // ==========================================
    {
        id: 'prod-chem-01',
        name: 'Быстрый воск-гидрофоб KochChemie Quick & Shine (500 мл)',
        category: 'AUTO_CHEMISTRY',
        categoryLabel: 'Воск и автохимия',
        price: 450,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Для всех типов ЛКП, стекла и пластика',
        specs: 'Глубокий блеск, антистатический и водоотталкивающий эффект',
        image: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-chem-02',
        name: 'Твердый воск Карнауба Soft99 Fusso Coat 12 Months',
        category: 'AUTO_CHEMISTRY',
        categoryLabel: 'Воск и автохимия',
        price: 680,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Долговременная защита кузова (до 12 месяцев)',
        specs: 'Банка 200 г + аппликатор для нанесения в комплекте',
        image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-chem-03',
        name: 'Очиститель колесных дисков с индикатором IronX (500 мл)',
        category: 'AUTO_CHEMISTRY',
        categoryLabel: 'Воск и автохимия',
        price: 360,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Безопасен для литых, кованых и хромированных дисков',
        specs: 'Нейтральный pH, растворяет металлическую пыль от колодок',
        image: 'https://images.unsplash.com/photo-1552975084-6e027cd345c2?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-chem-04',
        name: 'Кондиционер и очиститель кожи салона Leather Star (1L)',
        category: 'AUTO_CHEMISTRY',
        categoryLabel: 'Воск и автохимия',
        price: 490,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Подходит для натуральной кожи и экокожи Tesla',
        specs: 'Восстанавливает матовость, предотвращает растрескивание',
        image: 'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-chem-05',
        name: 'Чернитель резины с матовым эффектом Meguiars (473 мл)',
        category: 'AUTO_CHEMISTRY',
        categoryLabel: 'Воск и автохимия',
        price: 340,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Защита шин от УФ-лучей и пересыхания',
        specs: 'Гелевая основа, не разбрызгивается при движении',
        image: 'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&w=400&q=80',
    },

    // ==========================================
    // 4. ВЕТОШЬ И МИКРОФИБРА (4 шт.)
    // ==========================================
    {
        id: 'prod-cloth-01',
        name: 'Набор безворсовых микрофибровых салфеток (5 шт.)',
        category: 'CLOTHS_WAX',
        categoryLabel: 'Ветошь и микрофибра',
        price: 190,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Для располировки воска, ухода за салоном и экранами',
        specs: 'Плотность 400 GSM, лазерная обрезка краев, 40×40 см',
        image: 'https://images.unsplash.com/photo-1584813959583-69fc19f62f32?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-cloth-02',
        name: 'Полотенце для сушки кузова Twisted Pile (60×90 см)',
        category: 'CLOTHS_WAX',
        categoryLabel: 'Ветошь и микрофибра',
        price: 310,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Высушивает весь кузов в один проход без разводов',
        specs: 'Сверхвысокая плотность 1200 GSM, крученый ворс',
        image: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-cloth-03',
        name: 'Техническая хлопковая ветошь в рулоне (2 кг)',
        category: 'CLOTHS_WAX',
        categoryLabel: 'Ветошь и микрофибра',
        price: 220,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Незаменима в гараже для проверки масла и технических работ',
        specs: '100% натуральный хлопок, высокая впитываемость',
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80',
    },
    {
        id: 'prod-cloth-04',
        name: 'Вафельная салфетка для стекол и зеркал (2 шт.)',
        category: 'CLOTHS_WAX',
        categoryLabel: 'Ветошь и микрофибра',
        price: 140,
        inStock: true,
        compatibleCars: ['ALL'],
        compatibilityNote: 'Идеальная прозрачность лобового стекла без ворса',
        specs: 'Вафельное плетение, размер 40×40 см',
        image: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=400&q=80',
    },
];