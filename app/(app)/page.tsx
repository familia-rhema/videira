import { redirect } from 'next/navigation';

/** Escopo atual: só criar e gerenciar sementes. */
export default function HomePage() {
  redirect('/sementes');
}
