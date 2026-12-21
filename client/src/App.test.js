import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
it('renders the portfolio landing page with its store and routes', () => {
  const html = renderToString(<App />);
  expect(html).toContain('Portfolio');
});
