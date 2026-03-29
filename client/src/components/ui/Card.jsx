import { useState } from 'react';
import { motion } from 'framer-motion';

const Card = ({ children, className = '', onClick, title, action, hoverEffect = true }) => {
  return (
    <motion.div
      whileHover={hoverEffect ? { y: -2, boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)' } : {}}
      className={`bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden ${className}`}
      onClick={onClick}
    >
      {title && (
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </motion.div>
  );
};

const CardHeader = ({ children, className = '' }) => (
  <div className={`px-6 py-4 border-b border-gray-100 dark:border-gray-800 ${className}`}>
    {children}
  </div>
);

const CardBody = ({ children, className = '' }) => (
  <div className={`p-6 ${className}`}>{children}</div>
);

const CardFooter = ({ children, className = '' }) => (
  <div className={`px-6 py-4 border-t border-gray-100 dark:border-gray-800 ${className}`}>
    {children}
  </div>
);

export { Card, CardHeader, CardBody, CardFooter };
