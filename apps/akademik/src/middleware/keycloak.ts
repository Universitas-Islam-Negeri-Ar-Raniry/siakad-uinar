import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
   url: "https://iam.ar-raniry.ac.id",
   realm: "uinar",
   clientId: "siakad",
});

export function keycloakLogout() {
   // logout() throws when Keycloak hasn't been initialized (e.g. auth bypass / mock user)
   // because the internal adapter is undefined. In that mode, fall back to reloading
   // the app to reset the mock session.
   if (keycloak.didInitialize) {
      keycloak.logout();
   } else {
      globalThis.location.reload();
   }
}

export default keycloak;
