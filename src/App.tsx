import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Layout, RequireAuth } from "./components/layout";
import { ActionDetail } from "./pages/action-detail";
import { ActionForm } from "./pages/action-form";
import { Actions } from "./pages/actions";
import { Home } from "./pages/home";
import { Login, Signup } from "./pages/auth";
import { ManageAction } from "./pages/manage-action";
import { NotFound } from "./pages/not-found";
import { Profile } from "./pages/profile";
import { Plans } from "./pages/plans";
import { Support } from "./pages/support";

export function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="entrar" element={<Login />} />
        <Route path="cadastro" element={<Signup />} />
        <Route path="acoes" element={<Actions />} />
        <Route path="acoes/nova" element={<RequireAuth organizer><ActionForm /></RequireAuth>} />
        <Route path="acoes/:id" element={<ActionDetail />} />
        <Route path="acoes/:id/editar" element={<RequireAuth organizer><ActionForm /></RequireAuth>} />
        <Route path="acoes/:id/inscritos" element={<RequireAuth organizer><ManageAction /></RequireAuth>} />
        <Route path="perfil" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="planos" element={<Plans />} />
        <Route path="apoie" element={<Support />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
