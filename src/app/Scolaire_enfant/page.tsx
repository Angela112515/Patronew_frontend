'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';


interface Student {
  id: number;
  annee: number;
  nom: string;
  prenom: string;
  naissance: string;
  section: string;
  sexe: string;
  religion: string;
}

interface FilterCriteria {
  annee: string;
  nom: string;
  prenom: string;
  naissance: string;
  section: string;
  sexe: string;
  religion: string;
}



const ScolairePage = () => {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState({
  annee: new Date().getFullYear(),
  nom: '',
  prenom: '',
  naissance: '',
  section: '',
  sexe: '',
  religion: ''
  });

  const [filterCriteria, setFilterCriteria] = useState<FilterCriteria>({
  annee: '',
  nom: '',
  prenom: '',
  naissance: '',
  section: '',
  sexe: '',
  religion: ''
});

const filteredStudents = useMemo(() => {
  return students.filter(student => {
    const anneeMatch = filterCriteria.annee === '' || 
      student.annee.toString().toLowerCase().includes(filterCriteria.annee.toLowerCase());
    
    const nomMatch = filterCriteria.nom === '' || 
      student.nom.toLowerCase().includes(filterCriteria.nom.toLowerCase());
    
    const prenomMatch = filterCriteria.prenom === '' || 
      student.prenom.toLowerCase().includes(filterCriteria.prenom.toLowerCase());
    
    const naissanceMatch = filterCriteria.naissance === '' || 
      new Date(student.naissance).toISOString().split('T')[0] === filterCriteria.naissance;
    
    const sectionMatch = filterCriteria.section === '' || 
      student.section === filterCriteria.section;
    
    const sexeMatch = filterCriteria.sexe === '' || 
      student.sexe === filterCriteria.sexe;
    
    const religionMatch = filterCriteria.religion === '' || 
      student.religion === filterCriteria.religion;

    return anneeMatch && nomMatch && prenomMatch && naissanceMatch && 
           sectionMatch && sexeMatch && religionMatch;
  });
}, [students, filterCriteria]);

const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  const { name, value, type } = e.target;
  
  // Traitement spécial pour les champs numériques
  if (name === 'annee') {
    const numValue = value === '' ? '' : value;
    setFilterCriteria(prev => ({
      ...prev,
      [name]: numValue
    }));
    return;
  }

  // Pour tous les autres champs
  setFilterCriteria(prev => ({
    ...prev,
    [name]: value
  }));
};

const [showFilter, setShowFilter] = useState(false);
useEffect(() => {
  fetchStudents();
}, []);
useEffect(() => {
  setFilteredCount(filteredStudents.length);
}, [filteredStudents]);
   // Typage du state students

  const fetchStudents = async () => {
    try {
      const response = await axios.get<{ success: boolean; enfants: Student[] }>('http://localhost:4400/api/enfants');
      if (response.data.success) {
        setStudents(response.data.enfants);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des enfants:', error);
      alert('Erreur lors du chargement des enfants');
    }
  };

const resetFilters = () => {
  setFilterCriteria({
    annee: '',
    nom: '',
    prenom: '',
    naissance: '',
    section: '',
    sexe: '',
    religion: ''
  });
};

// Ajouter le bouton de réinitialisation dans la section des filtres
<div className="flex justify-end mt-4">
  <button
    onClick={resetFilters}
    className="btn bg-gray-500 text-white hover:bg-gray-600"
  >
    Réinitialiser les filtres
  </button>
</div>

  const handleDelete = async (id: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet enfant ?')) {
      try {
        const response = await axios.delete(`http://localhost:4400/api/enfants/${id}`);
        if (response.data.success) {
          setStudents(students.filter(student => student.id !== id));
          alert('Enfant supprimé avec succès !');
        }
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression de l\'enfant');
      }
    }
  };


  // Add handleEdit function
   const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({
    annee: student.annee,
    nom: student.nom,
    prenom: student.prenom,
    naissance: student.naissance,
    section: student.section,
    sexe: student.sexe,
    religion: student.religion
    });
    setShowForm(true);
  };

  const [filteredCount, setFilteredCount] = useState<number>(0);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        // Update existing student
        const response = await axios.put(`http://localhost:4400/api/enfants/${editingStudent.id}`, formData);
        if (response.data.success) {
          setStudents(students.map(student => 
            student.id === editingStudent.id ? { ...student, ...formData } : student
          ));
          alert('Enfant modifié avec succès !');
        }
      } else {
        // Add new student
        const response = await axios.post('http://localhost:4400/api/ajouter-enfant', formData);
        if (response.data.success) {
          await fetchStudents();
          alert('Enfant ajouté avec succès !');
        }
      }
      setShowForm(false);
      setEditingStudent(null);
      setFormData({
        annee: new Date().getFullYear(),
        nom: '',
        prenom: '',
        naissance: '',
        section: '',
        sexe: '',
        religion: ''
      });
    } catch (error) {
      console.error('Erreur:', error);
      alert(editingStudent ? 'Erreur lors de la modification' : 'Erreur lors de l\'ajout');
    }
  };


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => router.push('/Accueil')}
          className="btn bg-gray-500 text-white hover:bg-gray-600 flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Retour à l'accueil
        </button>
      </div>
      <h1 className="text-3xl font-bold mb-6 text-sky-700">Tableau de Bord - Patronnés</h1>
      
      <div className="mt-6 flex justify-between items-center">
  <button 
    onClick={() => setShowFilter(!showFilter)}
    className="btn bg-sky-500 text-white hover:bg-sky-600 mb-4 flex items-center gap-2"
  >
    {showFilter ? (
      <>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
        </svg>
        Masquer les filtres
      </>
    ) : (
      <>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
        Afficher les filtres
      </>
    )}
  </button>
  
  <button 
    onClick={() => setShowForm(!showForm)}
    className="btn bg-sky-500 text-white hover:bg-sky-600 mb-4"
  >
    {showForm ? 'Fermer le formulaire' : 'Ajouter un patronné'}
  </button>
</div>


{showFilter && (
      <div className="mb-6 p-4 bg-white rounded-lg shadow-md">
  <h3 className="text-lg font-semibold mb-4">Filtrer les patronniers</h3>
  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Année</label>
      <input
        type="text"
        name="annee"
        value={filterCriteria.annee}
        onChange={handleFilterChange}
        className="w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
        placeholder="Filtrer par année"
      />
    </div>
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
      <input
        type="text"
        name="nom"
        value={filterCriteria.nom}
        onChange={handleFilterChange}
        className="w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
        placeholder="Filtrer par nom"
      />
    </div>
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
      <input
        type="text"
        name="prenom"
        value={filterCriteria.prenom}
        onChange={handleFilterChange}
        className="w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
        placeholder="Filtrer par prénom"
      />
    </div>
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
      <select
        name="section"
        value={filterCriteria.section}
        onChange={handleFilterChange}
        className="w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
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
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Sexe</label>
      <select
        name="sexe"
        value={filterCriteria.sexe}
        onChange={handleFilterChange}
        className="w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
      >
        <option value="">Tous</option>
        <option value="M">Masculin</option>
        <option value="F">Féminin</option>
      </select>
    </div>
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Religion</label>
      <select
        name="religion"
        value={filterCriteria.religion}
        onChange={handleFilterChange}
        className="w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
      >
        <option value="">Toutes</option>
        <option value="Chrétien catholique">Chrétien catholique</option>
        <option value="Autre">Autre</option>
      </select>
    </div>

    <div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Date de naissance</label>
  <input
    type="date"
    name="naissance"
    value={filterCriteria.naissance}
    onChange={handleFilterChange}
    className="w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
    placeholder="Filtrer par date de naissance"
  />
</div>
  </div>
  <div className="text-sky-600 font-medium">
    {filteredCount} élément{filteredCount !== 1 ? 's' : ''} trouvé{filteredCount !== 1 ? 's' : ''}
  </div>
</div>
)}

      {/* Formulaire d'ajout */}
      {showForm && (
        <div className="mb-8 p-6 bg-white rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold mb-4">
            {editingStudent ? 'Modifier le patronnier' : 'Ajouter un nouveau patronnier'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Année</label>
                <input
                  type="number"
                  name="annee"
                  value={formData.annee}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Nom</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Prénom</label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date de naissance</label>
                <input
                  type="date"
                  name="naissance"
                  value={formData.naissance}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Section</label>
                <select
                  name="section"
                  value={formData.section}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
                  required
                >
                  <option value="">Sélectionner une section</option>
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
<div>
    <label className="block text-sm font-medium text-gray-700">Sexe</label>
    <select
      name="sexe"
      value={formData.sexe}
      onChange={handleChange}
      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
      required
    >
      <option value="">Sélectionner le sexe</option>
      <option value="M">Masculin</option>
      <option value="F">Féminin</option>
    </select>
  </div>
  <div>
    <label className="block text-sm font-medium text-gray-700">Religion</label>
    <select
      name="religion"
      value={formData.religion}
      onChange={handleChange}
      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
      required
    >
      <option value="">Sélectionner la religion</option>
      <option value="Chrétien catholique">Chrétien catholique</option>
      <option value="Autre">Autre</option>
    </select>
  </div>

            </div>



<div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingStudent(null);
                  setFormData({
                    annee: new Date().getFullYear(),
                     nom: '',
                    prenom: '',
                    naissance: '',
                    section: '',
                    sexe: '',
                    religion: ''
                  });
                }}
                className="btn bg-gray-300 text-gray-700 hover:bg-gray-400"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="btn bg-sky-500 text-white hover:bg-sky-600"
              >
                {editingStudent ? 'Modifier' : 'Ajouter'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Table existante */}
      <div className="overflow-x-auto">
        <table className="table table-zebra w-full bg-white shadow-lg rounded-lg">
          {/* Table Header */}
          <thead>
            <tr className="bg-sky-100">
              <th className="px-4 py-3 text-left">Année</th>
    <th className="px-4 py-3 text-left">Nom</th>
    <th className="px-4 py-3 text-left">Prénom</th>
    <th className="px-4 py-3 text-left">Naissance</th>
    <th className="px-4 py-3 text-left">Section</th>
    <th className="px-4 py-3 text-left">Sexe</th>
    <th className="px-4 py-3 text-left">Religion</th>
    <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          
          {/* Table Body */}
          <tbody>
            
            {filteredStudents.map((student) => (
              <tr key={student.id} className="hover:bg-sky-50">
                <td className="px-4 py-3">{student.annee}</td>
      <td className="px-4 py-3">{student.nom}</td>
      <td className="px-4 py-3">{student.prenom}</td>
      <td className="px-4 py-3">{student.naissance}</td>
      <td className="px-4 py-3">{student.section}</td>
      <td className="px-4 py-3">{student.sexe === 'M' ? 'Masculin' : 'Féminin'}</td>
      <td className="px-4 py-3">{student.religion}</td>
      <td className="px-4 py-3">
                  <button 
                onClick={() => handleEdit(student)}
                className="btn btn-sm bg-sky-500 text-white mr-2 hover:bg-sky-600"
              >
                Modifier
              </button>
                  <button 
                    onClick={() => handleDelete(student.id)}
                    className="btn btn-sm bg-pink-400 text-white mr-2 hover:bg-pink-500"
                  >
                    Supprimer
                  </button>
                  <button 
  onClick={() => router.push(`/Scolaire_enfant/${student.id}`)}
  className="btn btn-sm bg-green-400 text-white hover:bg-green-500"
>
  Détails
</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ScolairePage;