import {
    FaGlobeAmericas,
    FaMicrochip,
    FaHandPaper,
    FaChartPie
} from 'react-icons/fa';

export const MENU_SECTIONS = [
    {
        id: 'general',
        title: '', // Intentionally removed "General"
        items: [
            {
                id: 'infographics', // Keeping ID same for routing compatibility
                label: 'Home Page',
                icon: FaChartPie,
                path: '/infographics'
            }
        ]
    },
    {
        id: 'component_engineering',
        title: 'Component Engineering',
        items: [
            {
                id: 'ai-obs',
                label: 'AI OBS System',
                icon: FaMicrochip,
                path: '/ai-obs'
            },
            {
                id: 'status',
                label: 'Component Status',
                icon: FaChartPie,
                path: '/status'
            },
            {
                id: 'pdn_analyze',
                label: 'PDN/PCN Analyzer',
                icon: FaHandPaper,
                path: '/pdn_analyze'
            },
            {
                id: 'geopolitics',
                label: 'Geopolitical Status',
                icon: FaGlobeAmericas,
                path: '/geopolitics'
            }
        ]
    }
];
