import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Helmet } from 'react-helmet';
import { fetchAdmins } from '../actions';
import requireAuth from '../components/hocs/requireAuth';

class AdminsListPage extends Component {
  componentDidMount() {
    if (!this.props.admins.length) {
      this.props.fetchAdmins().catch(() => {});
    }
  }

  renderAdmins() {
    return this.props.admins.map(admin => <li key={admin.id}>{admin.name}</li>);
  }

  render() {
    return (
      <section>
        <Helmet>
          <title>Protected Admins</title>
          <meta property="og:title" content="Protected Admins" />
        </Helmet>
        <h4>Protected List of Admins</h4>
        <ul>{this.renderAdmins()}</ul>
      </section>
    );
  }
}

function mapStateToProps({ admins }) {
  return { admins: Array.isArray(admins) ? admins : [] };
}

export default {
  component: requireAuth(
    connect(mapStateToProps, { fetchAdmins })(AdminsListPage)
  ),
  loadData: ({ dispatch }) => dispatch(fetchAdmins())
};
