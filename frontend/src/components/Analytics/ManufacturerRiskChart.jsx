import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ManufacturerRiskChart = ({ data }) => {
    // Data format: [{ name: 'TI', riskRate: 85 }, { name: 'ST', riskRate: 40 } ...]
    // Sort data descending by riskRate before passing or here
    const sortedData = [...data].sort((a, b) => b.riskRate - a.riskRate).slice(0, 5);

    return (
        <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700 shadow-xl">
            <h3 className="text-xl font-bold text-white mb-4">🏭 Top 5 High-Risk Manufacturers</h3>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        layout="vertical"
                        data={sortedData}
                        margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" />
                        <YAxis dataKey="name" type="category" stroke="#f8fafc" width={80} />
                        <Tooltip
                            cursor={{ fill: '#334155', opacity: 0.4 }}
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                            formatter={(value) => [`${value}%`, 'Obsolescence Rate']}
                        />
                        <Bar dataKey="riskRate" radius={[0, 4, 4, 0]} barSize={25}>
                            {sortedData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.riskRate > 50 ? '#ef4444' : '#f59e0b'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default ManufacturerRiskChart;
