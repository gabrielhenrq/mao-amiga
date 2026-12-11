import { Link } from "react-router";
import { buttonClass, Empty } from "../components/ui";

export function NotFound() {
  return <Empty title="Página não encontrada" text="O endereço pode ter mudado ou a ação não existe mais."><Link to="/acoes" className={buttonClass()}>Ver ações</Link></Empty>;
}
