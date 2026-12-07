import { useKeycloak } from '@react-keycloak/web';

export const useAuth = () => {
  const { keycloak, initialized } = useKeycloak();

  const isAuthenticated = !!keycloak.authenticated;
  
  const isAdmin = keycloak.hasRealmRole('ADMIN');
  const isCustomer = keycloak.hasRealmRole('CUSTOMER');

  const login = () => keycloak.login();
  // Return to the storefront: staying on a protected page would bounce straight back to sign-in.
  const logout = () => keycloak.logout({ redirectUri: `${window.location.origin}/` });

  return {
    keycloak,
    initialized,
    isAuthenticated,
    isAdmin,
    isCustomer,
    login,
    logout,
    token: keycloak.token,
    tokenParsed: keycloak.tokenParsed,
  };
};
