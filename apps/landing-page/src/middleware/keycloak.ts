import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
   url: "https://iam.ar-raniry.ac.id",
   realm: "uinar",
   clientId: "siakad",
});

export function keycloakLogout() {
   // logout() throws when Keycloak hasn't been initialized (e.g. auth bypass),
   // so fall back to a reload to reset the bypass session.
   if (keycloak.didInitialize) {
      keycloak.logout();
   } else {
      globalThis.location.reload();
   }
}

export default keycloak;
