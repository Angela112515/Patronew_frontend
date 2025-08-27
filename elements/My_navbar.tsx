import React from "react";
import Link from "next/link";

const My_navbar = () => {
  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 w-[95%] max-w-7xl z-50">
      <div className="w-full shadow-lg bg-gradient-to-r from-blue-50 via-blue-100 to-blue-200 rounded-2xl border-2 border-blue-200">
        <div className="navbar container mx-auto px-4">
          {/* Logo */}
          <div className="flex-1">
            <Link href="/" className="flex items-center gap-2">
              <img src="logo_patro.jpg" alt="Logo" className="h-14 rounded-lg shadow-md" />
              <span className="text-xl font-bold text-blue-700">Patro</span>
            </Link>
          </div>

          {/* Menu */}
          <div className="flex-none">
            <ul className="menu menu-horizontal px-1 text-blue-700 font-medium">
              <li>
                <Link href="/Accueil" className="hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-all">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/Guide" className="hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-all">
                  Guide
                </Link>
              </li>

              {/* Patro scolaire */}
              <li>
                <details>
                  <summary className="cursor-pointer hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-all">
                    Patro scolaire
                  </summary>
                  <ul className="bg-white shadow-lg rounded-lg p-2 mt-2 w-48 border border-blue-100">
                    <li>
                      <Link href="/Scolaire_enfant" className="hover:bg-blue-100 rounded-md px-2 py-1 block">
                        Patronnés
                      </Link>
                    </li>
                    <li>
                      <Link href="/Scolaire_animateur" className="hover:bg-blue-100 rounded-md px-2 py-1 block">
                        Animateurs
                      </Link>
                    </li>
                    <li>
                      <Link href="/Scolaire_directeur" className="hover:bg-blue-100 rounded-md px-2 py-1 block">
                        Directeurs
                      </Link>
                    </li>
                  </ul>
                </details>
              </li>

              {/* Patro vacance */}
              <li>
                <details>
                  <summary className="cursor-pointer hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-all">
                    Patro vacance
                  </summary>
                  <ul className="bg-white shadow-lg rounded-lg p-2 mt-2 w-48 border border-blue-100">
                    <li>
                      <Link href="/Vacance_enfant" className="hover:bg-blue-100 rounded-md px-2 py-1 block">
                        Patronnés
                      </Link>
                    </li>
                    <li>
                      <Link href="/Vacance_animateur" className="hover:bg-blue-100 rounded-md px-2 py-1 block">
                        Animateurs
                      </Link>
                    </li>
                    <li>
                      <Link href="/Vacance_directeur" className="hover:bg-blue-100 rounded-md px-2 py-1 block">
                        Directeurs
                      </Link>
                    </li>
                  </ul>
                </details>
              </li>

              {/* Statistiques*/}
              <li>
                <details>
                  <summary className="cursor-pointer hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-all">
                    Statistiques
                  </summary>
                  <ul className="bg-white shadow-lg rounded-lg p-2 mt-2 w-48 border border-blue-100">
                    <li>
                      <Link href="/Statistique_scolaire" className="hover:bg-blue-100 rounded-md px-2 py-1 block">
                        Patro scolaire
                      </Link>
                    </li>
                    <li>
                      <Link href="/Statistique_vacance" className="hover:bg-blue-100 rounded-md px-2 py-1 block">
                        Patro Vacance
                      </Link>
                    </li>
                    
                  </ul>
                </details>
              </li>

            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default My_navbar;