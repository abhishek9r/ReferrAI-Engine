import React from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative bg-[#0a0a0a] border border-[#1a1a1a] w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className="flex justify-between items-center p-6 border-b border-[#1a1a1a]">
            <h2 className="text-sm font-bold tracking-[0.2em] text-white uppercase font-mono">{title}</h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-[#1a1a1a] text-[#404040] hover:text-white transition-all rounded-lg"
            >
              <X size={18} />
            </button>
          </div>
          <div className="p-8 max-h-[80vh] overflow-y-auto custom-scrollbar">
            {children}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default Modal;
