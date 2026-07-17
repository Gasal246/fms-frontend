import React, { memo } from 'react';

const SiteHeader = memo(({ title, subtitle, children }) => {
    return (
        <div className="sm:flex sm:justify-between sm:items-start mb-8">
            <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                    {title}
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">
                    {subtitle}
                </p>
            </div>
            {children}
        </div>
    );
});

SiteHeader.displayName = 'SiteHeader';
export default SiteHeader;
