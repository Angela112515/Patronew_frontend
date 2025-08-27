'use client';
import { usePathname } from 'next/navigation';
import My_navbar from '../../elements/My_navbar';
import Footer from '../../elements/Footer';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Fonction pour vérifier si le chemin est une page de détails
  const isDetailPage = (path: string) => {
  return (
    (path.startsWith('/Scolaire_enfant/') && path !== '/Scolaire_enfant') ||
    (path.startsWith('/Scolaire_animateur/') && path !== '/Scolaire_animateur')
  );
};

  // Liste des pages publiques où le layout ne doit pas apparaître
  const publicPages = [
    '/Connexion',
    '/connexion',
    '/Inscription',
    '/inscription',
    '/Scolaire_enfant',
    '/Scolaire_animateur'
  ];

  // Nouvelle logique : vérifier si c'est une page de détails
  const showLayout = !publicPages.includes(pathname) && 
                    !isDetailPage(pathname) && 
                    pathname !== '/';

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