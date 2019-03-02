import React from 'react';
import { Helmet } from 'react-helmet';

const NotFoundPage = ({ staticContext = {} }) => {
  staticContext.notFound = true;

  return (
    <section>
      <Helmet>
        <title>404 - Page Not Found</title>
      </Helmet>
      <h1>Route not found.</h1>
    </section>
  );
};

export default {
  component: NotFoundPage
};
