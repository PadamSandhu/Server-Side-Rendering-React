import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Helmet } from 'react-helmet';
import { fetchUsers } from '../actions';

class UsersListPage extends Component {
  componentDidMount() {
    if (!this.props.users.length) {
      this.props.fetchUsers().catch(() => {});
    }
  }

  renderUsers() {
    return this.props.users.map(user => <li key={user.id}>{user.name}</li>);
  }

  renderHead() {
    return (
      <Helmet>
        <title>{`${this.props.users.length} Users Loaded`}</title>
        <meta property="og:title" content="Users Directory" />
      </Helmet>
    );
  }

  render() {
    return (
      <section>
        {this.renderHead()}
        <h4>Users Directory</h4>
        <ul>{this.renderUsers()}</ul>
      </section>
    );
  }
}

function mapStateToProps({ users }) {
  return { users: Array.isArray(users) ? users : [] };
}

function loadData(store) {
  return store.dispatch(fetchUsers());
}

export default {
  loadData,
  component: connect(mapStateToProps, { fetchUsers })(UsersListPage)
};
