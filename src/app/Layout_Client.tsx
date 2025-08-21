'use client';
import { usePathname } from 'next/navigation';
import My_navbar from '../../elements/My_navbar';
import Footer from '../../elements/Footer';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Liste des pages publiques où le layout ne doit pas apparaître
  const publicPages = [
    '/Connexion',
    '/connexion',
    '/Inscription',
    '/inscription',
    '/Scolaire_enfant'
  ];

  // Nouvelle logique : afficher le layout sur la page d'accueil et les pages protégées
  const showLayout = !publicPages.includes(pathname) && pathname !== '/';

  // Si on est sur la page d'accueil (/Accueil), on affiche aussi le layout
  const isAccueilPage = pathname === '/Accueil' || pathname === '/accueil';
  const shouldShowLayout = showLayout || isAccueilPage;

  return (
    <>
      {shouldShowLayout && <My_navbar />}
      {children}
      {shouldShowLayout && <Footer />}
    </>
  );
}