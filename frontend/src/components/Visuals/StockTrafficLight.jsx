import React from 'react';
import { getStockStatus } from '../../utils/colorSystem';

const StockTrafficLight = ({ stock, leadTimeWeeks }) => {
    const status = getStockStatus(stock, leadTimeWeeks);

    const getLightStyle = (color) => {
        const isActive = status === color;
        let baseClass = "w-3 h-3 rounded-full transition-all duration-300 ";

        if (isActive) {
            if (color === 'green') return baseClass + "bg-green-500 shadow-[0_0_10px_#22c55e] scale-110";
            if (color === 'yellow') return baseClass + "bg-yellow-500 shadow-[0_0_10px_#eab308] scale-110";
            if (color === 'red') return baseClass + "bg-red-500 shadow-[0_0_10px_#ef4444] scale-110";
        }

        return baseClass + "bg-slate-700 opacity-30";
    };

    return (
        <div className="flex gap-2 p-2 bg-black/40 rounded-full border border-white/10 w-fit backdrop-blur-sm">
            <div className={getLightStyle('red')} title="No Stock (>10w)" />
            <div className={getLightStyle('yellow')} title="No Stock (<10w)" />
            <div className={getLightStyle('green')} title="In Stock" />
        </div>
    );
};

export default StockTrafficLight;
