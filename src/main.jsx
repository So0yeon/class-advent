import React from 'react';import {createRoot} from 'react-dom/client';import App from './App';import './styles.css';import {cleanUrl} from './update';
cleanUrl();
createRoot(document.getElementById('root')).render(<App/>);
