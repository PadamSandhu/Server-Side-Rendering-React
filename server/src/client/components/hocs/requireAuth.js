import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Redirect } from 'react-router-dom';

export default ChildComponent => {
  class RequireAuth extends Component {
    render() {
      switch (this.props.auth) {
        case false:
          return <Redirect to="/" />;
        case null:
          return <div className="auth-pending">Checking session...</div>;
        default:
          return <ChildComponent {...this.props} />;
      }
    }
  }

  RequireAuth.displayName = `RequireAuth(${ChildComponent.displayName ||
    ChildComponent.name ||
    'Component'})`;

  function mapStateToProps({ auth }) {
    return { auth };
  }

  return connect(mapStateToProps)(RequireAuth);
};
