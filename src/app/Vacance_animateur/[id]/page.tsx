'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter, useParams } from 'next/navigation';
import DetailsPopupFormAnimateur from '../../../../elements/DetailsPopupFormAnimateur';

interface Animateur {
  id: number;
  nom: string;
  prenom: string;
  fonction: string;
  naissance: string;
  sexe: string;
  section: string;
  religion?: string;
  photo?: string;
  photo_base64?: string;
  details?: {
    email?: string;
    contact_whatsapp?: string;
    autre_contact?: string;
    religion?: string;
    realisation?: string;
    communaute?: string;
    est_catechumene?: boolean;
    est_bapteme?: boolean;
    est_premiere_communion?: boolean;
    est_confirmation?: boolean;
  };
}

interface DetailFormData {
  email: string;
  contact_whatsapp: string;
  autre_contact: string;
  religion: string;
  realisation: string;
  communaute: string;
  est_catechumene: boolean;
  est_bapteme: boolean;
  est_premiere_communion: boolean;
  est_confirmation: boolean;
}

const ImageUpload = ({
  animateurId,
  currentPhoto,
  onPhotoUpdate,
  photoBase64,
}: {
  animateurId: number;
  currentPhoto?: string;
  onPhotoUpdate: (photoUrl: string) => void;
  photoBase64?: string;
}) => {
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append('photo', file);
      formData.append('animateur_id', animateurId.toString());

      const response = await axios.post(
        'http://localhost:4400/api/upload-photo-vacance-animateur',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      if (response.data.success) {
        const photoUrl = response.data.photoUrl || response.data.photo_base64;
        onPhotoUpdate(photoUrl);
      }
    } catch (error) {
      alert("Erreur lors du téléchargement de l'image");
    }
  };

  return (
    <div className="flex items-center gap-6 mb-6">
      <div className="w-28 h-28 relative rounded-full overflow-hidden shadow-md border-2 border-sky-200">
        {photoBase64 ? (
          <img
            src={
              photoBase64.startsWith('data:image')
                ? photoBase64
                : `data:image/jpeg;base64,${photoBase64}`
            }
            alt="Photo de l'animateur"
            className="w-full h-full object-cover"
          />
        ) : currentPhoto ? (
          <img src={currentPhoto} alt="Photo" className="w-full h-full object-cover" />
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

export default function DetailAnimateurPage() {
  const router = useRouter();
  const params = useParams();
  const [animateur, setAnimateur] = useState<Animateur | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<DetailFormData>({
    email: '',
    contact_whatsapp: '',
    autre_contact: '',
    religion: '',
    realisation: '',
    communaute: '',
    est_catechumene: false,
    est_bapteme: false,
    est_premiere_communion: false,
    est_confirmation: false,
  });
  const [fetchError, setFetchError] = useState<string | null>(null);

  const handlePhotoUpdate = (photoUrl: string) => {
    setAnimateur(prev => prev ? { ...prev, photo_base64: photoUrl } : null);
  };

  useEffect(() => {
    const fetchAnimateur = async () => {
      try {
        console.log('Fetching animateur data for ID:', params.id);
        const response = await axios.get(`http://localhost:4400/api/vacance-animateurs/${params.id}`);
        console.log('Server response:', response.data);
        
        if (response.data.success && response.data.animateur) {
          const animateurData = response.data.animateur;
          console.log('Animateur data received:', animateurData);
          setAnimateur(animateurData);
          setFormData({
            email: animateurData.email ?? '',
            contact_whatsapp: animateurData.contact_whatsapp ?? '',
            autre_contact: animateurData.autre_contact ?? '',
            religion: animateurData.religion ?? '',
            realisation: animateurData.realisation ?? '',
            communaute: animateurData.communaute ?? '',
            est_catechumene: !!animateurData.est_catechumene,
            est_bapteme: !!animateurData.est_bapteme,
            est_premiere_communion: !!animateurData.est_premiere_communion,
            est_confirmation: !!animateurData.est_confirmation,
          });
          setFetchError(null);
        } else {
          setFetchError('Aucun animateur trouvé pour cet ID.');
          setAnimateur(null);
        }
      } catch (error: any) {
        setFetchError('Erreur lors du chargement: ' + (error?.message || 'inconnue'));
        setAnimateur(null);
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchAnimateur();
  }, [params.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      console.log('Envoi des détails:', { animateur_id: params.id, ...formData });
      const response = await axios.post('http://localhost:4400/api/details-vacance-animateur', {
        animateur_id: params.id, ...formData
      });
      
      console.log('Réponse de l\'ajout des détails:', response.data);
      
      if (response.data.success) {
        // Récupérer les données mises à jour
        const updatedResponse = await axios.get(`http://localhost:4400/api/vacance-animateurs/${params.id}`);
        console.log('Réponse de la mise à jour:', updatedResponse.data);
        
        if (updatedResponse.data.success && updatedResponse.data.animateur) {
          const updatedAnimateur = updatedResponse.data.animateur;
          console.log('Animateur mis à jour:', updatedAnimateur);
          
          // Mettre à jour l'état avec les détails
          setAnimateur(prev => ({
            ...prev,
            ...updatedAnimateur,
            email: updatedAnimateur.details?.email ?? '',
            contact_whatsapp: updatedAnimateur.details?.contact_whatsapp ?? '',
            autre_contact: updatedAnimateur.details?.autre_contact ?? '',
            religion: updatedAnimateur.details?.religion ?? '',
            realisation: updatedAnimateur.details?.realisation ?? '',
            communaute: updatedAnimateur.details?.communaute ?? '',
            est_catechumene: updatedAnimateur.details?.est_catechumene ?? false,
            est_bapteme: updatedAnimateur.details?.est_bapteme ?? false,
            est_premiere_communion: updatedAnimateur.details?.est_premiere_communion ?? false,
            est_confirmation: updatedAnimateur.details?.est_confirmation ?? false
          }));
          
          setShowForm(false);
          alert('Détails enregistrés avec succès');
        } else {
          console.error('Erreur dans la réponse de mise à jour:', updatedResponse.data);
          alert('Erreur lors de la récupération des détails mis à jour');
        }
      } else {
        console.error('Erreur dans la réponse:', response.data);
        alert('Erreur lors de l\'enregistrement des détails');
      }
    } catch (error: any) {
      console.error('Erreur détaillée:', error);
      alert('Erreur lors de l\'ajout des détails: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <div className="p-8 text-sky-600">Chargement...</div>;

  if (fetchError) {
    return (
      <div className="p-8 text-red-600 bg-red-50 border border-red-200 rounded-xl m-8">
        <strong>Erreur :</strong> {fetchError}
      </div>
    );
  }

  if (!animateur) {
    return (
      <div className="p-8 text-gray-600 bg-gray-50 border border-gray-200 rounded-xl m-8">
        Aucun animateur trouvé pour cet ID.
      </div>
    );
  }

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
          {animateur?.details?.email ? 'Modifier les détails' : 'Ajouter des détails'}
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h1 className="text-2xl font-bold mb-6 text-sky-700">
          Détails de l&apos;animateur - {animateur?.prenom} {animateur?.nom}
        </h1>

        {animateur && (
          <ImageUpload
            animateurId={animateur.id}
            currentPhoto={animateur.photo}
            onPhotoUpdate={handlePhotoUpdate}
            photoBase64={animateur.photo_base64}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CardSection title="Informations de base">
            <InfoField label="Nom" value={animateur?.nom} />
            <InfoField label="Prénom" value={animateur?.prenom} />
            <InfoField label="Fonction" value={animateur?.fonction} />
            <InfoField label="Naissance" value={animateur?.naissance} />
            <InfoField label="Sexe" value={animateur?.sexe} />
            <InfoField label="Section" value={animateur?.section} />
            <InfoField label="Religion" value={animateur?.religion} />
          </CardSection>

          <CardSection title="Contact">
            <InfoField label="Email" value={animateur?.details?.email} />
            <InfoField label="Contact WhatsApp" value={animateur?.details?.contact_whatsapp} />
            <InfoField label="Autre contact" value={animateur?.details?.autre_contact} />
          </CardSection>

          {/* Affichage conditionnel des infos religieuses */}
          {animateur?.religion?.toLowerCase() === "chrétien catholique" && (
            <CardSection title="Informations religieuses">
              {animateur?.details?.communaute && <InfoField label="Communauté" value={animateur.details.communaute} />}
              {animateur?.details?.est_catechumene && <InfoField label="Catéchumène" value="Oui" />}
              {animateur?.details?.est_bapteme && <InfoField label="Baptême" value="Oui" />}
              {animateur?.details?.est_premiere_communion && <InfoField label="1ère communion" value="Oui" />}
              {animateur?.details?.est_confirmation && <InfoField label="Confirmation" value="Oui" />}
            </CardSection>
          )}

          <CardSection title="Réalisations" full>
            <InfoField label="Réalisations" value={animateur?.details?.realisation} />
          </CardSection>
        </div>

        {/* Modal de modification/ajout des détails */}
        <DetailsPopupFormAnimateur
          isOpen={showForm}
          onClose={() => setShowForm(false)}
          formData={formData}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          religion={formData.religion}
        />
      </div>
    </div>
  );
}

// Composants réutilisables
const InfoField = ({ label, value }: { label: string; value?: string | number }) => (
  value ? (
    <div className="p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
      <span className="text-sm font-medium text-gray-500">{label}</span>
      <p className="text-base text-gray-800">{value}</p>
    </div>
  ) : null
);

const CardSection = ({ title, children, full }: { title: string; children: React.ReactNode; full?: boolean }) => (
  <div className={`${full ? "col-span-2" : ""} bg-gradient-to-r from-sky-50 via-white to-rose-50 p-4 rounded-xl shadow-sm`}>
    <h2 className="text-lg font-semibold text-sky-600 mb-3">{title}</h2>
    <div className="space-y-2">{children}</div>
  </div>
);