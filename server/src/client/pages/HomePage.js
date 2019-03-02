import React from 'react';
import { Helmet } from 'react-helmet';

const HomePage = () => (
  <section className="center-align" style={{ marginTop: '140px' }}>
    <Helmet>
      <title>React SSR</title>
      <meta property="og:title" content="React SSR" />
    </Helmet>
    <h3>Universal React Application</h3>
    <p>Isomorphic server-rendered React 16 and Redux 4 runtime.</p>
  </section>
);

export default {
  component: HomePage
};
