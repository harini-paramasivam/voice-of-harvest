import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const Header = ({ onLogout }) => {
  const { getText } = useLanguage();

  return (
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', background: '#4CAF50', color: 'white' }}>
      <h1>{getText('title')}</h1>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <button onClick={onLogout} style={{ background: 'red', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer' }}>
          {getText('logout')}
        </button>
      </div>
    </header>
  );
};

export default Header;