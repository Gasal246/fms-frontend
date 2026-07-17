import React from 'react';
import clsx from 'clsx';

const Skeleton = ({ className, ...props }) => {
    return (
        <div
            className={clsx("animate-pulse bg-gray-200/50 dark:bg-gray-700/50 rounded-md", className)}
            {...props}
        />
    );
};

export { Skeleton };
