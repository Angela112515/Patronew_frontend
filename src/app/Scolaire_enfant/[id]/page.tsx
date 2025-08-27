'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter, useParams } from 'next/navigation';
import DetailsPopupForm from '../../../../elements/DetailsPopupFormProps';

interface Student {
  id: number;
  annee: number;
  nom: string;
  prenom: string;
  naissance: string;
  section: string;
  sexe: string;
  religion: string;
  domicile: string;
  quartier: string;
  rue: string;
  lot: string;
  nom_pere: string;
  profession_pere: string;
  nom_mere: string;
  profession_mere: string;
  personne_urgence: string;
  ecole: string;
  classe: string;
  portfolio: string;
  realisation: string;
  photo?: string;
}

interface DetailFormData {
  domicile: string;
  quartier: string;
  rue: string;
  lot: string;
  nom_pere: string;
  profession_pere: string;
  nom_mere: string;
  profession_mere: string;
  personne_urgence: string;
  ecole: string;
  classe: string;
  portfolio: string;
  realisation: string;
}

// ✅ Upload d'image stylisé
const ImageUpload = ({ studentId, currentPhoto, onPhotoUpdate }: { 
  studentId: number, 
  currentPhoto?: string,
  onPhotoUpdate: (photoUrl: string) => void 
}) => {
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append('photo', file);
      formData.append('enfant_id', studentId.toString());
      
      console.log('Uploading photo for student:', studentId);
      
      const response = await axios.post(
        'http://localhost:4400/api/upload-photo',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      if (response.data.success) {
        // Get the photo URL from the response
        const photoUrl = response.data.photoUrl;
        onPhotoUpdate(photoUrl);
        console.log('Photo uploaded successfully:', photoUrl);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Erreur lors du téléchargement de l\'image');
    }
  };

  return (
    <div className="flex items-center gap-6 mb-6">
      <div className="w-28 h-28 relative rounded-full overflow-hidden shadow-md border-2 border-sky-200">
        {currentPhoto ? (
          <img
            src={`http://localhost:4400/api/photos/${studentId}`}
            alt="Photo"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
            Pas de photo
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <label className="cursor-pointer bg-sky-400 hover:bg-sky-500 text-white px-4 py-2 rounded-lg shadow-sm transition">
          <span>Changer la photo</span>
          <input
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleImageUpload}
          />
        </label>
        {currentPhoto && (
          <button
            onClick={() => onPhotoUpdate('')}
            className="bg-rose-400 hover:bg-rose-500 text-white px-4 py-2 rounded-lg shadow-sm transition"
          >
            Supprimer la photo
          </button>
        )}
      </div>
    </div>
  );
};

export default function DetailPage() {
  const router = useRouter();
  const params = useParams();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<DetailFormData>({
    domicile: '', quartier: '', rue: '', lot: '',
    nom_pere: '', profession_pere: '', nom_mere: '', profession_mere: '',
    personne_urgence: '', ecole: '', classe: '', portfolio: '', realisation: ''
  });

  const handlePhotoUpdate = (photoUrl: string) => {
    setStudent(prev => prev ? { ...prev, photo: photoUrl } : null);
  };

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const response = await axios.get(`http://localhost:4400/api/enfant/${params.id}`);
        if (response.data.success && response.data.enfant) {
          const studentData = response.data.enfant;
          try {
            const photoResponse = await axios.get(`http://localhost:4400/api/photos/${params.id}`);
            if (photoResponse.status === 200) {
              studentData.photo = `http://localhost:4400/api/photos/${params.id}`;
            }
          } catch (photoError) {
            console.log('No photo found for student');
            studentData.photo = '';
          }
          setStudent(studentData);
          setFormData({
            domicile: studentData.domicile ?? '',
            quartier: studentData.quartier ?? '',
            rue: studentData.rue ?? '',
            lot: studentData.lot ?? '',
            nom_pere: studentData.nom_pere ?? '',
            profession_pere: studentData.profession_pere ?? '',
            nom_mere: studentData.nom_mere ?? '',
            profession_mere: studentData.profession_mere ?? '',
            personne_urgence: studentData.personne_urgence ?? '',
            ecole: studentData.ecole ?? '',
            classe: studentData.classe ?? '',
            portfolio: studentData.portfolio ?? '',
            realisation: studentData.realisation ?? ''
          });
        }
      } catch (error) {
        console.error('Erreur:', error);
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchStudent();
  }, [params.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:4400/api/details-enfant', {
        enfant_id: params.id, ...formData
      });
      if (response.data.success) {
        const updatedResponse = await axios.get(`http://localhost:4400/api/enfant/${params.id}`);
        if (updatedResponse.data.success) {
          setStudent(updatedResponse.data.enfant);
          setShowForm(false);
          alert('Détails enregistrés avec succès');
        }
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de l\'ajout des détails');
    }
  };

  if (loading) return <div className="p-8 text-sky-600">Chargement...</div>;

  return (
    <div className="p-6 bg-gradient-to-b from-sky-50 via-gray-50 to-rose-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => router.back()}
          className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded-lg shadow-sm transition"
        >
          Retour
        </button>
        <button
          onClick={() => setShowForm(true)}
          className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-lg shadow-sm transition"
        >
          {student?.domicile ? 'Modifier les détails' : 'Ajouter des détails'}
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h1 className="text-2xl font-bold mb-6 text-sky-700">
          Détails du patronné - {student?.prenom} {student?.nom}
        </h1>

        {student && (
          <ImageUpload
            studentId={student.id}
            currentPhoto={student.photo}
            onPhotoUpdate={handlePhotoUpdate}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CardSection title="Informations de base">
            <InfoField label="Année" value={student?.annee} />
            <InfoField label="Nom" value={student?.nom} />
            <InfoField label="Prénom" value={student?.prenom} />
            <InfoField label="Naissance" value={student?.naissance} />
            <InfoField label="Section" value={student?.section} />
            <InfoField label="Sexe" value={student?.sexe} />
            <InfoField label="Religion" value={student?.religion} />
          </CardSection>

          <CardSection title="Adresse">
            <InfoField label="Domicile" value={student?.domicile} />
            <InfoField label="Quartier" value={student?.quartier} />
            <InfoField label="Rue" value={student?.rue} />
            <InfoField label="Lot" value={student?.lot} />
          </CardSection>

          <CardSection title="Parents">
            <InfoField label="Nom du père" value={student?.nom_pere} />
            <InfoField label="Profession du père" value={student?.profession_pere} />
            <InfoField label="Nom de la mère" value={student?.nom_mere} />
            <InfoField label="Profession de la mère" value={student?.profession_mere} />
            <InfoField label="Contact d'urgence" value={student?.personne_urgence} />
          </CardSection>

          <CardSection title="Scolarité">
            <InfoField label="École" value={student?.ecole} />
            <InfoField label="Classe" value={student?.classe} />
          </CardSection>

          <CardSection title="Réalisations" full>
            <InfoField label="Portfolio" value={student?.portfolio} />
            <InfoField label="Réalisations" value={student?.realisation} />
          </CardSection>
        </div>
      </div>

      <DetailsPopupForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        formData={formData}
        handleChange={handleChange}
        handleSubmit={handleSubmit}
      />
    </div>
  );
}

// ✅ Composants réutilisables
const InfoField = ({ label, value }: { label: string; value?: string | number }) => (
  <div className="p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
    <span className="text-sm font-medium text-gray-500">{label}</span>
    <p className="text-base text-gray-800">{value || '-'}</p>
  </div>
);

const CardSection = ({ title, children, full }: { title: string; children: React.ReactNode; full?: boolean }) => (
  <div className={`${full ? "col-span-2" : ""} bg-gradient-to-r from-sky-50 via-white to-rose-50 p-4 rounded-xl shadow-sm`}>
    <h2 className="text-lg font-semibold text-sky-600 mb-3">{title}</h2>
    <div className="space-y-2">{children}</div>
  </div>
);