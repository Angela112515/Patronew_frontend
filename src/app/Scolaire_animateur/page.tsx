'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

interface Animateur {
  id: number;
  nom: string;
  prenom: string;
  fonction: string;
  naissance: string;
  sexe: string;
  section: string;
}



const ScolaireAnimateur = () => {
  const router = useRouter();
  const [filterVisible, setFilterVisible] = useState(false);
const [filters, setFilters] = useState({
  nom: '',
  prenom: '',
  fonction: '',
  sexe: '',
  section: ''
});
  const [animateurs, setAnimateurs] = useState<Animateur[]>([]);
  const [loading, setLoading] = useState(true);

const [showAddModal, setShowAddModal] = useState(false);
  const [newAnimateur, setNewAnimateur] = useState({
    nom: '',
    prenom: '',
    fonction: '',
    naissance: '',
    sexe: '',
    section: ''
  });

const handleAddAnimateur = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:4400/api/animateurs', newAnimateur);
      if (response.data.success) {
        setAnimateurs([...animateurs, { ...newAnimateur, id: response.data.animateurId }]);
        setShowAddModal(false);
        setNewAnimateur({ nom: '', prenom: '', fonction: '', naissance: '', sexe: '', section: '' });
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de l\'ajout de l\'animateur');
    }
  };
const [error, setError] = useState<string | null>(null);



  // Fetch animateurs
  useEffect(() => {
    const fetchAnimateurs = async () => {
      try {
        const response = await axios.get('http://localhost:4400/api/animateurs');
        if (response.data.success) {
          setAnimateurs(response.data.animateurs);
        }
      } catch (error) {
        console.error('Erreur:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnimateurs();
  }, []);

  // Filter animateurs
  const filteredAnimateurs = animateurs.filter((animateur) => {
  return (
    (filters.nom === '' || animateur.nom.toLowerCase().includes(filters.nom.toLowerCase())) &&
    (filters.prenom === '' || animateur.prenom.toLowerCase().includes(filters.prenom.toLowerCase())) &&
    (filters.fonction === '' || animateur.fonction.toLowerCase().includes(filters.fonction.toLowerCase())) &&
    (filters.sexe === '' || animateur.sexe === filters.sexe) &&
    (filters.section === '' || animateur.section === filters.section)
  );
});
  // Handle actions
const handleDelete = async (id: number) => {
  if (window.confirm('Êtes-vous sûr de vouloir supprimer cet animateur ? Cette action est irréversible.')) {
    try {
      const response = await axios.delete(`http://localhost:4400/api/animateurs/${id}`);
      if (response.data.success) {
        setAnimateurs(animateurs.filter(a => a.id !== id));
        alert('Animateur supprimé avec succès');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la suppression de l\'animateur');
    }
  }
};

  useEffect(() => {
    const fetchAnimateurs = async () => {
      try {
        const response = await axios.get('http://localhost:4400/api/animateurs');
        console.log('Response:', response.data); // Debug log
        if (response.data.success) {
          setAnimateurs(response.data.animateurs);
        }
      } catch (error) {
        console.error('Erreur:', error);
        setError('Impossible de charger les animateurs');
      } finally {
        setLoading(false);
      }
    };

    fetchAnimateurs();
  }, []);

  const [showEditModal, setShowEditModal] = useState(false);
const [editingAnimateur, setEditingAnimateur] = useState<Animateur | null>(null);

const handleEdit = (animateur: Animateur) => {
  setEditingAnimateur(animateur);
  setShowEditModal(true);
};

const handleEditSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!editingAnimateur) return;

  try {
    const response = await axios.put(`http://localhost:4400/api/animateurs/${editingAnimateur.id}`, editingAnimateur);
    if (response.data.success) {
      setAnimateurs(animateurs.map(a => 
        a.id === editingAnimateur.id ? editingAnimateur : a
      ));
      setShowEditModal(false);
      setEditingAnimateur(null);
      alert('Animateur modifié avec succès');
    }
  } catch (error) {
    console.error('Erreur:', error);
    alert('Erreur lors de la modification de l\'animateur');
  }
};

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-sky-700">Tableau de Bord - Animateurs</h1>

        <button 
          onClick={() => setShowAddModal(true)}
          className="btn bg-sky-500 text-white hover:bg-sky-600"
        >
          Ajouter un animateur
        </button>

        </div>
        {/* Add Modal */}
      {showAddModal && (
<div className="fixed inset-0 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
            <h2 className="text-2xl font-bold text-sky-700 mb-6">Ajouter un Animateur</h2>
            
            <form onSubmit={handleAddAnimateur} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
                  <input
                    type="text"
                    required
                    className="input input-bordered w-full"
                    value={newAnimateur.nom}
                    onChange={(e) => setNewAnimateur({...newAnimateur, nom: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
                  <input
                    type="text"
                    required
                    className="input input-bordered w-full"
                    value={newAnimateur.prenom}
                    onChange={(e) => setNewAnimateur({...newAnimateur, prenom: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Fonction</label>
                  <input
                    type="text"
                    required
                    className="input input-bordered w-full"
                    value={newAnimateur.fonction}
                    onChange={(e) => setNewAnimateur({...newAnimateur, fonction: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date de naissance</label>
                  <input
                    type="date"
                    required
                    className="input input-bordered w-full"
                    value={newAnimateur.naissance}
                    onChange={(e) => setNewAnimateur({...newAnimateur, naissance: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sexe</label>
                  <select
                    required
                    className="select select-bordered w-full"
                    value={newAnimateur.sexe}
                    onChange={(e) => setNewAnimateur({...newAnimateur, sexe: e.target.value})}
                  >
                    <option value="">Sélectionner</option>
                    <option value="M">Masculin</option>
                    <option value="F">Féminin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Section</label>
                  <select
                    required
                    className="select select-bordered w-full"
                    value={newAnimateur.section}
                    onChange={(e) => setNewAnimateur({...newAnimateur, section: e.target.value})}
                  >
                    <option value="">sélectionner</option>
        <option value="Ste Antoinette néo">Ste Antoinette néo</option>
        <option value="Ste Maria Goretti">Ste Maria Goretti</option>
        <option value="Ste Thérèse">Ste Thérèse</option>
        <option value="Ste Bernadette">Ste Bernadette</option>
        <option value="St Ange">St Ange</option>
        <option value="St Kizito">St Kizito</option>
        <option value="St Tharcis">St Tharcis</option>
        <option value="St Joseph">St Joseph</option>
        <option value="St Vincent">St Vincent</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn bg-gray-500 text-white hover:bg-gray-600"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn bg-sky-500 text-white hover:bg-sky-600"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


    
      {/* Filters */}
      <div className="mb-6">
  <button
    onClick={() => setFilterVisible(!filterVisible)}
    className="btn bg-sky-500 text-white hover:bg-sky-600 mb-4"
  >
    {filterVisible ? 'Masquer les filtres' : 'Afficher les filtres'}
  </button>

  {filterVisible && (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-white rounded-lg shadow">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
        <input
          type="text"
          className="input input-bordered w-full"
          value={filters.nom}
          onChange={(e) => setFilters({ ...filters, nom: e.target.value })}
          placeholder="Filtrer par nom"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
        <input
          type="text"
          className="input input-bordered w-full"
          value={filters.prenom}
          onChange={(e) => setFilters({ ...filters, prenom: e.target.value })}
          placeholder="Filtrer par prénom"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Fonction</label>
        <input
          type="text"
          className="input input-bordered w-full"
          value={filters.fonction}
          onChange={(e) => setFilters({ ...filters, fonction: e.target.value })}
          placeholder="Filtrer par fonction"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Sexe</label>
        <select
          className="select select-bordered w-full"
          value={filters.sexe}
          onChange={(e) => setFilters({ ...filters, sexe: e.target.value })}
        >
          <option value="">Tous</option>
          <option value="M">Masculin</option>
          <option value="F">Féminin</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Section</label>
        <select
          className="select select-bordered w-full"
          value={filters.section}
          onChange={(e) => setFilters({ ...filters, section: e.target.value })}
        >
          <option value="">Toutes les sections</option>
          <option value="Ste Antoinette néo">Ste Antoinette néo</option>
          <option value="Ste Maria Goretti">Ste Maria Goretti</option>
          <option value="Ste Thérèse">Ste Thérèse</option>
          <option value="Ste Bernadette">Ste Bernadette</option>
          <option value="St Ange">St Ange</option>
          <option value="St Kizito">St Kizito</option>
          <option value="St Tharcis">St Tharcis</option>
          <option value="St Joseph">St Joseph</option>
          <option value="St Vincent">St Vincent</option>
        </select>
      </div>

      <div className="flex items-end">
        <button
          onClick={() => setFilters({ nom: '', prenom: '', fonction: '', sexe: '', section: '' })}
          className="btn bg-gray-500 text-white hover:bg-gray-600"
        >
          Réinitialiser
        </button>
      </div>
    </div>
  )}
</div>

<div className="flex justify-between items-center mb-4">
  <p className="text-gray-600">
    {filteredAnimateurs.length} {filteredAnimateurs.length > 1 ? 'animateurs trouvés' : 'animateur trouvé'}
    {filteredAnimateurs.length !== animateurs.length && ` sur ${animateurs.length} au total`}
  </p>
</div>

{/* Edit Modal */}
{showEditModal && editingAnimateur && (
  <div className="fixed inset-0 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
      <h2 className="text-2xl font-bold text-sky-700 mb-6">Modifier l&apos;Animateur</h2>
      
      <form onSubmit={handleEditSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
            <input
              type="text"
              required
              className="input input-bordered w-full"
              value={editingAnimateur.nom}
              onChange={(e) => setEditingAnimateur({...editingAnimateur, nom: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
            <input
              type="text"
              required
              className="input input-bordered w-full"
              value={editingAnimateur.prenom}
              onChange={(e) => setEditingAnimateur({...editingAnimateur, prenom: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Fonction</label>
            <input
              type="text"
              required
              className="input input-bordered w-full"
              value={editingAnimateur.fonction}
              onChange={(e) => setEditingAnimateur({...editingAnimateur, fonction: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date de naissance</label>
            <input
              type="date"
              required
              className="input input-bordered w-full"
              value={editingAnimateur.naissance}
              onChange={(e) => setEditingAnimateur({...editingAnimateur, naissance: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sexe</label>
            <select
              required
              className="select select-bordered w-full"
              value={editingAnimateur.sexe}
              onChange={(e) => setEditingAnimateur({...editingAnimateur, sexe: e.target.value})}
            >
              <option value="">Sélectionner</option>
              <option value="M">Masculin</option>
              <option value="F">Féminin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Section</label>
            <select
              required
              className="select select-bordered w-full"
              value={editingAnimateur.section}
              onChange={(e) => setEditingAnimateur({...editingAnimateur, section: e.target.value})}
            >
              <option value="">Sélectionner</option>
              <option value="Ste Antoinette néo">Ste Antoinette néo</option>
              <option value="Ste Maria Goretti">Ste Maria Goretti</option>
              <option value="Ste Thérèse">Ste Thérèse</option>
              <option value="Ste Bernadette">Ste Bernadette</option>
              <option value="St Ange">St Ange</option>
              <option value="St Kizito">St Kizito</option>
              <option value="St Tharcis">St Tharcis</option>
              <option value="St Joseph">St Joseph</option>
              <option value="St Vincent">St Vincent</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-4 mt-6">
          <button
            type="button"
            onClick={() => {
              setShowEditModal(false);
              setEditingAnimateur(null);
            }}
            className="btn bg-gray-500 text-white hover:bg-gray-600"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="btn bg-sky-500 text-white hover:bg-sky-600"
          >
            Modifier
          </button>
        </div>
      </form>
    </div>
  </div>
)}


{error && (
        <div className="text-red-500 mb-4">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-500"></div>
        </div>
      ) : (
      <div className="overflow-x-auto">
        <table className="table table-zebra w-full bg-white shadow-lg rounded-lg">
          <thead>
            <tr className="bg-sky-100">
              <th className="px-4 py-3 text-left">Nom</th>
              <th className="px-4 py-3 text-left">Prénom</th>
              <th className="px-4 py-3 text-left">Fonction</th>
              <th className="px-4 py-3 text-left">Date de Naissance</th>
              <th className="px-4 py-3 text-left">Sexe</th>
              <th className="px-4 py-3 text-left">Section</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
                {/* Table */}

          <tbody>
            {filteredAnimateurs.map((animateur) => (
              <tr key={animateur.id} className="hover:bg-sky-50">
                <td className="px-4 py-3">{animateur.nom}</td>
                <td className="px-4 py-3">{animateur.prenom}</td>
                <td className="px-4 py-3">{animateur.fonction}</td>
                <td className="px-4 py-3">{animateur.naissance}</td>
                <td className="px-4 py-3">{animateur.sexe}</td>
                <td className="px-4 py-3">{animateur.section}</td>
<td className="px-4 py-3">
  <div className="flex space-x-2">
    <button 
  onClick={() => handleEdit(animateur)}
  className="p-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
>
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
    <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
  </svg>
</button>
    <button 
      onClick={() => handleDelete(animateur.id)}
      className="p-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
    </button>
    <button 
onClick={() => router.push(`/Scolaire_animateur/${animateur.id}`)}     
 className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
      </svg>
    </button>
  </div>
</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
};

export default ScolaireAnimateur;