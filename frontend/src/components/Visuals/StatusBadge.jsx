import React from 'react';
import { getStatusColor } from '../../utils/colorSystem';

const StatusBadge = ({ status, className = '' }) => {
    const colorHex = getStatusColor(status);

    // Determine text color style based on background brightness (simplified for specific palette)
    // Active (Green) -> Black Text
    // Obsolete/EOL/Blue -> White Text
    const isBright = status?.toUpperCase() === 'ACTIVE';
    const textColor = isBright ? 'text-black' : 'text-white';

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border border-white/20 shadow-sm ${textColor} ${className}`}
            style={{ backgroundColor: colorHex, textShadow: isBright ? 'none' : '0 1px 2px rgba(0,0,0,0.5)' }}
        >
            {status || 'UNKNOWN'}
        </span>
    );
};

export default StatusBadge;
