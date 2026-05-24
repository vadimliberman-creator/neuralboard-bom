import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const RiskTimeline = ({ data }) => {
    // Transformations for Gantt-like effect
    // We represent "Today" as 0. The bar length is months until LTB.
    // We need to calculate months until LTB for each component.

    const processedData = data.map(item => {
        const today = new Date();
        const ltbDate = new Date(item.ltbDate);

        // Validate Date
        if (isNaN(ltbDate.getTime())) return null;

        // Difference in months
        const diffTime = ltbDate - today;
        const diffMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));

        return {
            name: item.name,
            monthsLeft: diffMonths > 0 ? diffMonths : 0, // No negative bars
            isCritical: diffMonths < 6 // Critical if less than 6 months
        };
    }).filter(item => item !== null);

    return (
        <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700 shadow-xl">
            <h3 className="text-xl font-bold text-white mb-4">💣 The Ticking Bomb Timeline (Months to LTB)</h3>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        layout="vertical"
                        data={processedData}
                        margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                        <XAxis type="number" stroke="#94a3b8" />
                        <YAxis dataKey="name" type="category" stroke="#f8fafc" width={100} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                            cursor={{ fill: '#334155', opacity: 0.4 }}
                        />
                        <Bar dataKey="monthsLeft" radius={[0, 4, 4, 0]} barSize={20}>
                            {processedData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.isCritical ? '#ef4444' : '#3b82f6'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default RiskTimeline;
