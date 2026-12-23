import { Home } from "../views/Home";

// i produttori si leggono dal database della piattaforma
export const revalidate = 300;

export default function Pagina() {
  return <Home lingua="it" />;
}
