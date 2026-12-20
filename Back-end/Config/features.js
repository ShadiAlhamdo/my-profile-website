// Disabled by default; only the explicit string true enables public accounts.
const enabled = name => process.env[name] === 'true';
const publicLogin = () => enabled('PUBLIC_LOGIN');
const publicRegistration = () => enabled('PUBLIC_REGISTRATION');
const canLogin = user => !!user && (user.isAdmin === true || publicLogin());
module.exports = {publicLogin, publicRegistration, canLogin};
