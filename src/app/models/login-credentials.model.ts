/** Unes credencials escrites al formulari d'inici de sessió. */
export interface LoginCredentials {
  /** Nom d'usuari sense espais als extrems. */
  userName: string;
  /** Contrasenya tal com s'ha escrit, sense retallar. */
  password: string;
}
