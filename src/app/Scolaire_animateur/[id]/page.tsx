'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

interface Animateur {
  id: number;
  nom: string;
  prenom: string;
  fonction: string;
  naissance: string;
  sexe: string;
  section: string;
}

const DetailsAnimateur = ({ params }: { params: { id: string } }) => {
  const router = useRouter();
  const [animateur, setAnimateur] = useState<Animateur | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnimateur = async () => {
      try {
        const response = await axios.get(`http://localhost:4400/api/animateurs/${params.id}`);
        if (response.data.success) {
          setAnimateur(response.data.animateur);
        }
      } catch (error) {
        console.error('Erreur:', error);
        setError('Impossible de charger les détails de l\'animateur');
      } finally {
        setLoading(false);
      }
    };

    fetchAnimateur();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-500"></div>
      </div>
    );
  }

  if (error || !animateur) {
    return (
      <div className="p-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error || 'Animateur non trouvé'}
        </div>
        <button
          onClick={() => router.back()}
          className="mt-4 btn bg-gray-500 text-white hover:bg-gray-600"
        >
          Retour
        </button>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-sky-700">
            Détails de l&apos;Animateur
          </h1>
          <button
            onClick={() => router.back()}
            className="btn bg-gray-500 text-white hover:bg-gray-600"
          >
            Retour
          </button>
        </div>

        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Nom</h3>
                <p className="mt-1 text-lg text-gray-900">{animateur.nom}</p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500">Prénom</h3>
                <p className="mt-1 text-lg text-gray-900">{animateur.prenom}</p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500">Fonction</h3>
                <p className="mt-1 text-lg text-gray-900">{animateur.fonction}</p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500">Date de naissance</h3>
                <p className="mt-1 text-lg text-gray-900">{new Date(animateur.naissance).toLocaleDateString()}</p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500">Sexe</h3>
                <p className="mt-1 text-lg text-gray-900">
                  {animateur.sexe === 'M' ? 'Masculin' : 'Féminin'}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500">Section</h3>
                <p className="mt-1 text-lg text-gray-900">{animateur.section}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailsAnimateur;