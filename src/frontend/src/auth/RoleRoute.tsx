import { Navigate, Outlet } from 'react-router-dom';
import type { Persona } from '@/portfolio/types';
import { homeOf } from './access';
import { useAccount } from './Session';

/**
 * Rotas privadas de um papel. A guarda fica na própria árvore de rotas, então vale para qualquer endereço que o
 * roteador aceite (maiúsculas, barra no fim). Conta de outro papel volta para a área dela.
 */
export function RoleRoute({ role }: { role: Persona }) {
  const account = useAccount();
  return account && account.role !== role ? <Navigate to={homeOf(account.role)} replace /> : <Outlet />;
}
