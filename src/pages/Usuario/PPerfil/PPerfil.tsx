import type { JSX } from "react";
import Layout from "../../../components/Layout/Layout";
import PerfilUsuario from "../../../components/Usuario/PerfilUsuario/PerfilUsuario";

import InstalarApp from "../../../components/Common/InstalarApp";

function PPerfil(): JSX.Element {
  return (
    <Layout>
      <div className="mx-auto max-w-3xl"><InstalarApp /></div>
      <PerfilUsuario />
    </Layout>
  );
}

export default PPerfil;