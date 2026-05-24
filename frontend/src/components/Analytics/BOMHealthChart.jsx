import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = {
    Active: '#4ade80',   // Green
    NRND: '#facc15',     // Yellow
    EOL: '#fb923c',      // Orange
    Obsolete: '#f87171'  // Red
};

const BOMHealthChart = ({ data, overallScore }) => {
    // Data format: [{ name: 'Active', value: 400 }, ...]

    return (
        <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700 shadow-xl relative">
            <h3 className="text-xl font-bold text-white mb-4">🏥 BOM Health Distribution</h3>
            <div className="h-[300px] w-full flex justify-center items-center relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#94a3b8'} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9', borderRadius: '8px' }}
                        />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    </PieChart>
                </ResponsiveContainer>

                {/* Center Text */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none mt-2">
                    <div className="text-sm text-slate-400">Risk Score</div>
                    <div className={`text-3xl font-bold ${overallScore > 80 ? 'text-red-500' : overallScore > 50 ? 'text-orange-400' : 'text-green-400'}`}>
                        {overallScore}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BOMHealthChart;
