import React from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Cell,
} from "recharts";

interface HistogramData {
    band: string;
    count: number;
}

interface ScoreHistogramChartProps {
    data: HistogramData[];
}

export const ScoreHistogramChart: React.FC<ScoreHistogramChartProps> = ({ data }) => {
    const colors = ["#B3261E", "#B7791F", "#D97706", "#0D9488", "#0F766E"];

    return (
        <div className="w-full h-64 bg-white p-4 rounded-3xl border border-hairline shadow-subtle">
            <h4 className="font-display font-semibold text-sm text-ink mb-2">
                Bidder Score Distribution
            </h4>
            <ResponsiveContainer width="100%" height="85%">
                <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="band" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: "#0B1F3A",
                            color: "#F6F4EE",
                            borderRadius: "12px",
                            fontSize: "12px",
                        }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};
