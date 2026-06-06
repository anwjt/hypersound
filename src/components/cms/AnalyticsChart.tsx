'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AnalyticsChartProps {
  data: { date: string; views: number }[];
}

export default function AnalyticsChart({ data }: AnalyticsChartProps) {
  if (!data || data.length === 0) {
    return <div className="h-full w-full flex items-center justify-center text-muted-foreground text-sm">No data available for this period.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
        <XAxis 
          dataKey="date" 
          stroke="#666" 
          fontSize={12} 
          tickLine={false} 
          axisLine={false}
          minTickGap={20}
        />
        <YAxis 
          stroke="#666" 
          fontSize={12} 
          tickLine={false} 
          axisLine={false} 
          allowDecimals={false}
        />
        <Tooltip 
          contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
          itemStyle={{ color: '#fff' }}
          labelStyle={{ color: '#888', marginBottom: '4px' }}
        />
        <Line 
          type="monotone" 
          dataKey="views" 
          stroke="#00E5FF" 
          strokeWidth={3}
          dot={{ r: 4, fill: '#00E5FF', strokeWidth: 0 }}
          activeDot={{ r: 6, fill: '#fff', stroke: '#00E5FF', strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
