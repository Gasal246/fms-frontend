import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const DashboardMetricCard = ({ title, value, percentage, icon: Icon, trend, colorClass, bentoClass, link }) => {
    const CardContent = (
        <>
            <div className="flex justify-between items-start mb-4">
                <div className={`p-4 rounded-2xl glass-accent shadow-lg ${colorClass} transition-transform group-hover:scale-110 duration-300`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex flex-col items-end">
                    {percentage && (
                        <div className={`text-xs font-bold px-2 py-1 rounded-full ${trend === 'up' ? 'text-green-500 bg-green-500/10' : 'text-red-500 bg-red-500/10'}`}>
                            {trend === 'up' ? '▲' : '▼'} {percentage}%
                        </div>
                    )}
                    {link && (
                        <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <ArrowRight size={16} className="text-violet-500" />
                        </div>
                    )}
                </div>
            </div>
            <div>
                <h3 className="text-gray-500 dark:text-gray-400 text-xs font-bold mb-1 uppercase tracking-widest">{title}</h3>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl md:text-4xl font-extrabold text-gray-800 dark:text-gray-100 tracking-tighter">{value}</span>
                </div>
            </div>
        </>
    );

    if (link) {
        return (
            <Link to={link} className={`neumorphic-card p-6 flex flex-col justify-between ${bentoClass} group cursor-pointer border-none no-underline`}>
                {CardContent}
            </Link>
        );
    }

    return (
        <div className={`neumorphic-card p-6 flex flex-col justify-between ${bentoClass} group border-none`}>
            {CardContent}
        </div>
    );
};

export default DashboardMetricCard;
