import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface RiskItem {
    name: string;
    value: number;
    color: string;
}

interface RiskBreakdownDonutProps {
    data: RiskItem[];
}

export const RiskBreakdownDonut: React.FC<RiskBreakdownDonutProps> = ({ data }) => {
    return (
        <div className="w-full h-64 bg-white p-4 rounded-3xl border border-hairline shadow-subtle flex flex-col justify-between">
            <h4 className="font-display font-semibold text-sm text-ink mb-1">
                Risk Share Breakdown
            </h4>
            <ResponsiveContainer width="100%" height="85%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{
                            backgroundColor: "#0B1F3A",
                            color: "#F6F4EE",
                            borderRadius: "12px",
                            fontSize: "12px",
                        }}
                    />
                    <Legend
                        verticalAlign="bottom"
                        height={36}
                        formatter={(value: string | number | boolean) => (
                            <span className="text-xs font-medium text-slate-700">{String(value)}</span>
                        )}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};
