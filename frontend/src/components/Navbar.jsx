import React from 'react';
import { Search, Bell, Settings, Terminal } from 'lucide-react';

const Navbar = ({ title }) => {
  return (
    <header className="h-16 border-b border-[#262626] flex items-center justify-between px-8 bg-[#000000] sticky top-0 z-10">
      <div className="flex items-center space-x-4">
        <Terminal size={18} className="text-[#a1a1aa]" />
        <h2 className="text-sm font-bold tracking-widest">{title?.toUpperCase() || 'SYSTEM_STATUS'}</h2>
      </div>
      
      <div className="flex items-center space-x-6">
        <div className="relative group">
          <Search size={18} className="text-[#a1a1aa] group-focus-within:text-white transition-colors" />
          <input 
            type="text" 
            placeholder="SEARCH_DB..." 
            className="absolute right-0 top-0 opacity-0 focus:opacity-100 focus:relative w-48 bg-[#111111] border border-[#262626] px-3 py-1 text-[10px] outline-none transition-all duration-300 rounded-lg"
          />
        </div>
        
        <button className="relative p-2 hover:bg-[#111111] rounded-lg transition-colors">
          <Bell size={18} className="text-[#a1a1aa] hover:text-white" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full border-2 border-black"></span>
        </button>
        
        <button className="p-2 hover:bg-[#111111] rounded-lg transition-colors">
          <Settings size={18} className="text-[#a1a1aa] hover:text-white" />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
