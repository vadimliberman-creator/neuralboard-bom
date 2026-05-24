import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const CostImpactChart = ({ data }) => {
    // Data format: [{ quarter: 'Q1', cost: 5000 }, ...]

    return (
        <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700 shadow-xl">
            <h3 className="text-xl font-bold text-white mb-4">💰 Strategic Cost Impact (LTB Cost)</h3>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                        <XAxis dataKey="quarter" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" tickFormatter={(value) => `$${value / 1000}k`} />
                        <Tooltip
                            cursor={{ fill: '#334155', opacity: 0.4 }}
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                            formatter={(value) => [`$${value.toLocaleString()}`, 'Estimated Cost']}
                        />
                        <Bar dataKey="cost" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40}>
                            {/* Gradient effect could go here if using SVG gradients */}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default CostImpactChart;
