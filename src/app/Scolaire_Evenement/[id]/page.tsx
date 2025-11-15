'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import axios from 'axios';
import { useRouter, useParams } from 'next/navigation';

interface Evenement {
  id: number;
  annee: number;
  evenement: string;
  date_debut: string;
  date_fin: string;
  cible: string;
}

interface DetailEvenement {
  lieu: string;
  description: string;
  objectif: string;
  nb_patronnes_attendus: number;
  nb_patronnes_presents: number;
  taux_participation_patronnes: number;
  nb_animateurs_attendus: number;
  nb_animateurs_presents: number;
  taux_participation_animateurs: number;
  partenaires: string;
  autres_personnes_ressources: string;
  financement: string;
  aspects_positifs: string;
  aspects_negatifs: string;
  suggestions: string;
  photos: string[];
  video: string;
}

const initialDetail: DetailEvenement = {
  lieu: '',
  description: '',
  objectif: '',
  nb_patronnes_attendus: 0,
  nb_patronnes_presents: 0,
  taux_participation_patronnes: 0,
  nb_animateurs_attendus: 0,
  nb_animateurs_presents: 0,
  taux_participation_animateurs: 0,
  partenaires: '',
  autres_personnes_ressources: '',
  financement: '',
  aspects_positifs: '',
  aspects_negatifs: '',
  suggestions: '',
  photos: Array(10).fill(''),
  video: '',
};

export default function EvenementDetailPage() {
  const router = useRouter();
  const params = useParams();
  // const evenementId = Array.isArray(params.id) ? params.id[0] : params.id;
  const [evenement, setEvenement] = useState<Evenement | null>(null);
  const [detail, setDetail] = useState<DetailEvenement>(initialDetail);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoError, setVideoError] = useState('');
  const [modalPhoto, setModalPhoto] = useState<string|null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Récupération des données pour l\'ID:', params.id);
        
        // Récupère les informations de l'événement et ses détails
        const response = await axios.get(`http://localhost:4400/api/detail-evenement/${params.id}`);
        console.log('Réponse du serveur:', response.data);
        
        if (response.data.success) {
          // Met à jour les informations de base de l'événement
          console.log('Informations de l\'événement:', response.data.evenement);
          setEvenement(response.data.evenement);

          // Met à jour les détails de l'événement s'ils existent
          if (response.data.detail) {
            console.log('Détails de l\'événement:', response.data.detail);
            setDetail({
              ...initialDetail,
              ...response.data.detail,
              photos: response.data.detail.photos || Array(10).fill(''),
              video: response.data.detail.video || '',
            });
          } else {
            console.log('Aucun détail trouvé pour cet événement');
          }
        } else {
          console.log('La requête n\'a pas réussi:', response.data);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des données:', error);
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchData();
  }, [params.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setDetail(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const handlePhotoChange = (idx: number, file: File | null) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('evenement_id', params.id as string);
    formData.append('index', idx.toString());
    axios.post('http://localhost:4400/api/upload-photo-evenement', formData)
      .then(res => {
        if (res.data.success && res.data.photoUrl) {
          setDetail(prev => {
            const newPhotos = [...prev.photos];
            newPhotos[idx] = res.data.photoUrl;
            return { ...prev, photos: newPhotos };
          });
        }
      });
  };

  // Upload vidéo (fichier, max 3 min)
  const handleVideoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setVideoError('');
    const file = e.target.files?.[0];
    if (!file) return;
    // Vérification rapide côté client (optionnelle, la vraie vérif est côté serveur)
    if (!file.type.startsWith('video/')) {
      setVideoError('Seuls les fichiers vidéo sont acceptés.');
      return;
    }
    setVideoUploading(true);
    const formData = new FormData();
    formData.append('video', file);
    try {
      const res = await axios.post('http://localhost:4400/api/upload-video-evenement', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success && res.data.videoUrl) {
        setDetail(prev => ({ ...prev, video: res.data.videoUrl }));
      } else {
        setVideoError(res.data.message || 'Erreur lors de l\'upload vidéo.');
      }
    } catch (err: any) {
      setVideoError(err?.response?.data?.message || 'Erreur lors de l\'upload vidéo.');
    } finally {
      setVideoUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const evenementId = Array.isArray(params.id) ? params.id[0] : params.id;

  // 🔍 Ajout de logs pour debug
  console.log("Params.id =", params.id);
  console.log("evenementId =", evenementId);
  console.log("Payload envoyé =", { evenement_id: evenementId, ...detail });

  try {
    // On envoie photo1 à photo10 et video
    const payload = {
      evenement_id: evenementId,
      ...detail,
      photo1: detail.photos[0],
      photo2: detail.photos[1],
      photo3: detail.photos[2],
      photo4: detail.photos[3],
      photo5: detail.photos[4],
      photo6: detail.photos[5],
      photo7: detail.photos[6],
      photo8: detail.photos[7],
      photo9: detail.photos[8],
      photo10: detail.photos[9],
      video: detail.video,
    };
    const response = await axios.post('http://localhost:4400/api/detail-evenement', payload);
    console.log("Après axios", response.data);

    if (response.data.success) {
      setShowForm(false);
      alert('Détails enregistrés avec succès');
    }
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'message' in error) {
      console.error("Erreur Axios brute:", error);
      alert("Erreur lors de l'ajout des détails: " + error.message);
    } else {
      alert("Erreur lors de l'ajout des détails");
    }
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
          {detail.description ? 'Modifier les détails' : 'Ajouter des détails'}
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h1 className="text-2xl font-bold mb-6 text-sky-700">
          Détails de l&apos;évènement - {evenement?.evenement}
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CardSection title="Informations de base">
            <InfoField label="Année" value={evenement?.annee} />
            <InfoField label="Nom" value={evenement?.evenement} />
            <InfoField label="Lieu" value={detail.lieu} />
            <InfoField label="Date début" value={evenement?.date_debut} />
            <InfoField label="Date fin" value={evenement?.date_fin} />
            <InfoField label="Cible" value={evenement?.cible} />
          </CardSection>

          <CardSection title="Détails de l'évènement">
            <InfoField label="Description" value={detail.description} />
            <InfoField label="Objectif" value={detail.objectif} />
            <InfoField label="Patronnés attendus" value={detail.nb_patronnes_attendus} />
            <InfoField label="Patronnés présents" value={detail.nb_patronnes_presents} />
            <InfoField label="Taux participation patronnés" value={detail.taux_participation_patronnes + '%'} />
            <InfoField label="Animateurs attendus" value={detail.nb_animateurs_attendus} />
            <InfoField label="Animateurs présents" value={detail.nb_animateurs_presents} />
            <InfoField label="Taux participation animateurs" value={detail.taux_participation_animateurs + '%'} />
            <InfoField label="Partenaires" value={detail.partenaires} />
            <InfoField label="Autres personnes ressources" value={detail.autres_personnes_ressources} />
            <InfoField label="Financement" value={detail.financement} />
            <InfoField label="Aspects positifs" value={detail.aspects_positifs} />
            <InfoField label="Aspects négatifs" value={detail.aspects_negatifs} />
            <InfoField label="Suggestions" value={detail.suggestions} />
          </CardSection>

          <CardSection title="Vidéo" full>
            {detail.video ? (
              <div className="mb-2">
                <video controls width="320" src={detail.video.startsWith('/uploads/') ? `http://localhost:4400${detail.video}` : detail.video} />
              </div>
            ) : (
              <div className="mb-2 text-gray-400">Aucune vidéo</div>
            )}
          </CardSection>

          <CardSection title="Photos (carrousel)" full>
            <PhotoCarousel photos={detail.photos.filter(Boolean)} onPhotoClick={setModalPhoto} />
            {modalPhoto && (
              <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setModalPhoto(null)}>
                <div className="relative max-w-3xl w-full" onClick={e => e.stopPropagation()}>
                  <img src={modalPhoto.startsWith('/uploads/') ? `http://localhost:4400${modalPhoto}` : modalPhoto} alt="Agrandissement" className="rounded-2xl max-h-[80vh] mx-auto shadow-2xl" />
                  <button className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2" onClick={() => setModalPhoto(null)}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              </div>
            )}
          </CardSection>
        </div>
      </div>

      {showForm && (
  <form
    className="fixed inset-0 bg-gradient-to-br from-blue-900/40 to-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    onSubmit={handleSubmit}
  >
    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl overflow-hidden max-h-[90vh] flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-200 via-blue-300 to-blue-500 px-8 py-6 relative">
        <button
          type="button"
          onClick={() => setShowForm(false)}
          className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/20 rounded-full p-2 transition-all duration-200"
          aria-label="Fermer"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <h2 className="text-3xl font-bold text-white text-center pr-12">
          ✨ Modifier les détails de l&apos;évènement
        </h2>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-300 via-blue-300 to-green-300"></div>
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-slate-50 to-blue-50/30">
        <div className="space-y-8">
          
          {/* Informations générales */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center mb-4">
              <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full mr-3"></div>
              <h3 className="text-xl font-bold text-blue-800">📝 Informations générales</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="flex items-center text-slate-700 font-medium mb-2">
                  <span className="w-2 h-2 bg-blue-400 rounded-full mr-2"></span>
                  Lieu
                </label>
                <input
                  name="lieu"
                  type="text"
                  value={detail.lieu || ''}
                  onChange={handleChange}
                  placeholder="Lieu de l'évènement"
                  className="w-full border-2 border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 rounded-xl p-4 transition-all duration-200 bg-white"
                />
              </div>
              <div>
                <label className="flex items-center text-slate-700 font-medium mb-2">
                  <span className="w-2 h-2 bg-blue-400 rounded-full mr-2"></span>
                  Description
                </label>
                <textarea 
                  name="description" 
                  value={detail.description} 
                  onChange={handleChange} 
                  placeholder="Décrivez votre évènement en détail..." 
                  className="w-full border-2 border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 rounded-xl p-4 transition-all duration-200 resize-none hover:border-blue-300 bg-white" 
                  rows={4} 
                />
              </div>
              <div>
                <label className="flex items-center text-slate-700 font-medium mb-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                  Objectif
                </label>
                <textarea 
                  name="objectif" 
                  value={detail.objectif} 
                  onChange={handleChange} 
                  placeholder="Quel est l'objectif principal de cet évènement ?" 
                  className="w-full border-2 border-slate-200 focus:border-green-400 focus:ring-4 focus:ring-green-100 rounded-xl p-4 transition-all duration-200 resize-none hover:border-green-300 bg-white" 
                  rows={3} 
                />
              </div>
            </div>
          </div>

          {/* Statistiques */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-pink-100">
            <div className="flex items-center mb-4">
              <div className="w-2 h-8 bg-gradient-to-b from-pink-400 to-pink-500 rounded-full mr-3"></div>
              <h3 className="text-xl font-bold text-pink-800">📊 Statistiques de participation</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Patronnés */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-4">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                  <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
                  Patronnés
                </h4>
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="text-blue-700 text-sm font-medium block mb-1">Attendus</label>
                    <input 
                      name="nb_patronnes_attendus" 
                      type="number" 
                      value={detail.nb_patronnes_attendus} 
                      onChange={handleChange} 
                      placeholder="0" 
                      className="w-full border-2 border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-lg p-3 transition-all duration-200 bg-white" 
                    />
                  </div>
                  <div>
                    <label className="text-blue-700 text-sm font-medium block mb-1">Présents</label>
                    <input 
                      name="nb_patronnes_presents" 
                      type="number" 
                      value={detail.nb_patronnes_presents} 
                      onChange={handleChange} 
                      placeholder="0" 
                      className="w-full border-2 border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-lg p-3 transition-all duration-200 bg-white" 
                    />
                  </div>
                  <div>
                    <label className="text-blue-700 text-sm font-medium block mb-1">Taux participation (%)</label>
                    <input 
                      name="taux_participation_patronnes" 
                      type="number" 
                      value={detail.taux_participation_patronnes} 
                      onChange={handleChange} 
                      placeholder="%" 
                      className="w-full border-2 border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-lg p-3 transition-all duration-200 bg-white" 
                    />
                  </div>
                </div>
              </div>

              {/* Animateurs */}
              <div className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-xl p-4">
                <h4 className="font-semibold text-green-800 mb-3 flex items-center">
                  <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
                  Animateurs
                </h4>
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="text-green-700 text-sm font-medium block mb-1">Attendus</label>
                    <input 
                      name="nb_animateurs_attendus" 
                      type="number" 
                      value={detail.nb_animateurs_attendus} 
                      onChange={handleChange} 
                      placeholder="0" 
                      className="w-full border-2 border-green-200 focus:border-green-500 focus:ring-4 focus:ring-green-100 rounded-lg p-3 transition-all duration-200 bg-white" 
                    />
                  </div>
                  <div>
                    <label className="text-green-700 text-sm font-medium block mb-1">Présents</label>
                    <input 
                      name="nb_animateurs_presents" 
                      type="number" 
                      value={detail.nb_animateurs_presents} 
                      onChange={handleChange} 
                      placeholder="0" 
                      className="w-full border-2 border-green-200 focus:border-green-500 focus:ring-4 focus:ring-green-100 rounded-lg p-3 transition-all duration-200 bg-white" 
                    />
                  </div>
                  <div>
                    <label className="text-green-700 text-sm font-medium block mb-1">Taux participation (%)</label>
                    <input 
                      name="taux_participation_animateurs" 
                      type="number" 
                      value={detail.taux_participation_animateurs} 
                      onChange={handleChange} 
                      placeholder="%" 
                      className="w-full border-2 border-green-200 focus:border-green-500 focus:ring-4 focus:ring-green-100 rounded-lg p-3 transition-all duration-200 bg-white" 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Organisation & Ressources */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center mb-4">
              <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-cyan-500 rounded-full mr-3"></div>
              <h3 className="text-xl font-bold text-blue-800"> Organisation & Ressources</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="flex items-center text-slate-700 font-medium mb-2">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full mr-2"></span>
                  Partenaires
                </label>
                <input 
                  name="partenaires" 
                  type="text" 
                  value={detail.partenaires} 
                  onChange={handleChange} 
                  placeholder="Vos partenaires..." 
                  className="w-full border-2 border-slate-200 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 rounded-lg p-3 transition-all duration-200 bg-white hover:border-cyan-300" 
                />
              </div>
              <div>
                <label className="flex items-center text-slate-700 font-medium mb-2">
                  <span className="w-2 h-2 bg-blue-400 rounded-full mr-2"></span>
                  Autres personnes ressources
                </label>
                <input 
                  name="autres_personnes_ressources" 
                  type="text" 
                  value={detail.autres_personnes_ressources} 
                  onChange={handleChange} 
                  placeholder="Personnes ressources..." 
                  className="w-full border-2 border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 rounded-lg p-3 transition-all duration-200 bg-white hover:border-blue-300" 
                />
              </div>
              <div>
                <label className="flex items-center text-slate-700 font-medium mb-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                  Financement
                </label>
                <input 
                  name="financement" 
                  type="text" 
                  value={detail.financement} 
                  onChange={handleChange} 
                  placeholder="Sources de financement..." 
                  className="w-full border-2 border-slate-200 focus:border-green-400 focus:ring-4 focus:ring-green-100 rounded-lg p-3 transition-all duration-200 bg-white hover:border-green-300" 
                />
              </div>
            </div>
          </div>

          {/* Évaluation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Aspects positifs */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100">
              <div className="flex items-center mb-4">
                <div className="w-2 h-8 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full mr-3"></div>
                <h3 className="text-xl font-bold text-green-800">✅ Aspects positifs</h3>
              </div>
              <textarea 
                name="aspects_positifs" 
                value={detail.aspects_positifs} 
                onChange={handleChange} 
                placeholder="Qu'est-ce qui a bien fonctionné ?" 
                className="w-full border-2 border-green-200 focus:border-green-400 focus:ring-4 focus:ring-green-100 rounded-xl p-4 transition-all duration-200 resize-none bg-white hover:border-green-300" 
                rows={4} 
              />
            </div>

            {/* Aspects négatifs */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-pink-100">
              <div className="flex items-center mb-4">
                <div className="w-2 h-8 bg-gradient-to-b from-pink-400 to-rose-500 rounded-full mr-3"></div>
                <h3 className="text-xl font-bold text-pink-800">⚠️ Points d&apos;amélioration</h3>
              </div>
              <textarea 
                name="aspects_negatifs" 
                value={detail.aspects_negatifs} 
                onChange={handleChange} 
                placeholder="Que peut-on améliorer ?" 
                className="w-full border-2 border-pink-200 focus:border-pink-400 focus:ring-4 focus:ring-pink-100 rounded-xl p-4 transition-all duration-200 resize-none bg-white hover:border-pink-300" 
                rows={4} 
              />
            </div>
          </div>

          {/* Suggestions */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center mb-4">
              <div className="w-2 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full mr-3"></div>
              <h3 className="text-xl font-bold text-indigo-800">💡 Suggestions d&apos;amélioration</h3>
            </div>
            <textarea 
              name="suggestions" 
              value={detail.suggestions} 
              onChange={handleChange} 
              placeholder="Vos idées pour les prochains évènements..." 
              className="w-full border-2 border-indigo-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 rounded-xl p-4 transition-all duration-200 resize-none bg-white hover:border-indigo-300" 
              rows={3} 
            />
          </div>

          {/* Photos */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center mb-4">
              <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-cyan-500 rounded-full mr-3"></div>
              <h3 className="text-xl font-bold text-blue-800">📸 Photos (max 10)</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {detail.photos.map((photo, idx) => (
                <div key={idx} className="group">
                  <div className="bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl p-2 border-2 border-dashed border-slate-300 hover:border-blue-400 transition-all duration-200">
                    {photo && (photo.startsWith('/uploads/') || photo.startsWith('http')) ? (
                      <div className="w-full h-20 relative">
                        <Image
                          src={photo.startsWith('/uploads/') ? `http://localhost:4400${photo}` : photo}
                          alt={`Photo ${idx + 1}`}
                          fill
                          style={{ objectFit: 'cover', borderRadius: '0.5rem' }}
                          className="shadow-sm"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-20 bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center rounded-lg text-slate-500">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handlePhotoChange(idx, e.target.files?.[0] || null)}
                    className="w-full text-xs mt-2 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 file:cursor-pointer cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Vidéo */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-pink-100">
            <div className="flex items-center mb-4">
              <div className="w-2 h-8 bg-gradient-to-b from-pink-500 to-rose-500 rounded-full mr-3"></div>
              <h3 className="text-xl font-bold text-pink-800">🎥 Vidéo (max 3 min)</h3>
            </div>
            <div>
              <label className="text-pink-700 text-sm font-medium block mb-2">
                Fichier vidéo (max 3 min)
              </label>
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                className="w-full text-xs mt-2 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-medium file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100 file:cursor-pointer cursor-pointer"
                disabled={videoUploading}
              />
              {videoUploading && <div className="text-pink-600 mt-2">Upload en cours...</div>}
              {videoError && <div className="text-red-600 mt-2">{videoError}</div>}
              {detail.video && (
                <div className="mt-4">
                  <video controls width="320" src={detail.video.startsWith('/uploads/') ? `http://localhost:4400${detail.video}` : detail.video} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer avec bouton */}
      <div className="bg-gradient-to-r from-slate-50 to-blue-50 px-8 py-6 border-t border-blue-100">
        <button 
          type="submit" 
          className="w-full bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 hover:from-blue-700 hover:via-blue-800 hover:to-blue-900 text-white px-8 py-4 rounded-2xl shadow-xl text-lg font-bold transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-blue-300"
        >
          💾 Enregistrer les modifications
        </button>
      </div>
    </div>
  </form>
)}
    </div>
  );
}

// Composants réutilisables améliorés
const InfoField = ({ label, value }: { label: string; value?: string | number }) => (
  <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-sky-50 hover:from-blue-100 hover:to-sky-100 transition-all duration-300 border border-blue-100/50 shadow-sm hover:shadow-md group">
    <div className="flex items-center mb-2">
      <div className="w-2 h-2 bg-blue-400 rounded-full mr-2 group-hover:bg-blue-500 transition-colors duration-200"></div>
      <span className="text-sm font-semibold text-blue-600 group-hover:text-blue-700 transition-colors duration-200">{label}</span>
    </div>
    <p className="text-base text-slate-700 font-medium pl-4 group-hover:text-slate-800 transition-colors duration-200">
      {value || <span className="text-blue-300 italic">Non renseigné</span>}
    </p>
  </div>
);

const CardSection = ({ title, children, full }: { title: string; children: React.ReactNode; full?: boolean }) => (
  <div className={`${full ? "col-span-1 xl:col-span-2" : ""} bg-gradient-to-br from-white/90 via-blue-25/50 to-sky-50/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-blue-100/60 hover:shadow-2xl transition-all duration-300`}>
    <div className="flex items-center mb-6">
      <div className="w-1 h-8 bg-gradient-to-b from-sky-400 to-blue-600 rounded-full mr-4"></div>
      <h2 className="text-xl font-bold bg-gradient-to-r from-sky-600 to-blue-700 bg-clip-text text-transparent">{title}</h2>
    </div>
    <div className="space-y-3">{children}</div>
  </div>
);

const PhotoCarousel = ({ photos, onPhotoClick }: { photos: string[], onPhotoClick?: (url: string) => void }) => {
  const validPhotos = photos.filter(photo => photo && (photo.startsWith('/uploads/') || photo.startsWith('http')));
  const [current, setCurrent] = useState(0);
  
  if (validPhotos.length === 0) {
    return (
      <div className="text-center py-12 bg-gradient-to-br from-blue-50 to-sky-100 rounded-2xl border-2 border-dashed border-blue-200">
        <svg className="w-16 h-16 mx-auto mb-4 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-blue-400 font-medium">Aucune photo disponible</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Image principale */}
      <div className="relative group">
        <div 
          className="w-80 h-80 relative cursor-zoom-in rounded-2xl overflow-hidden shadow-2xl border-4 border-white/50 hover:scale-105 transition-all duration-300" 
          onClick={() => onPhotoClick && onPhotoClick(validPhotos[current])}
        >
          <Image
            src={validPhotos[current].startsWith('/uploads/') ? `http://localhost:4400${validPhotos[current]}` : validPhotos[current]}
            alt={`Photo ${current + 1}`}
            fill
            style={{ objectFit: 'cover' }}
            className="transition-transform duration-300 group-hover:scale-110"
          />
          {/* Overlay avec icône zoom */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 rounded-full p-3">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
              </svg>
            </div>
          </div>
        </div>
        
        {/* Navigation arrows si plusieurs photos */}
        {validPhotos.length > 1 && (
          <>
            <button
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-blue-600 hover:text-blue-700 rounded-full p-2 shadow-lg transition-all duration-200 hover:scale-110"
              onClick={() => setCurrent(current === 0 ? validPhotos.length - 1 : current - 1)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-blue-600 hover:text-blue-700 rounded-full p-2 shadow-lg transition-all duration-200 hover:scale-110"
              onClick={() => setCurrent(current === validPhotos.length - 1 ? 0 : current + 1)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {/* Compteur de photos */}
        <div className="absolute top-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm font-medium backdrop-blur-sm">
          {current + 1} / {validPhotos.length}
        </div>
      </div>

      {/* Indicateurs de navigation */}
      {validPhotos.length > 1 && (
        <div className="flex gap-3">
          {validPhotos.map((_, idx) => (
            <button
              key={idx}
              className={`w-4 h-4 rounded-full transition-all duration-300 transform hover:scale-125 ${
                idx === current 
                  ? 'bg-gradient-to-r from-sky-400 to-blue-500 shadow-lg ring-2 ring-blue-200' 
                  : 'bg-blue-200 hover:bg-blue-300 shadow-sm'
              }`}
              onClick={() => setCurrent(idx)}
            />
          ))}
        </div>
      )}

      {/* Thumbnails (si plus de 3 photos) */}
      {validPhotos.length > 3 && (
        <div className="flex gap-2 mt-4">
          {validPhotos.slice(0, 6).map((photo, idx) => (
            <div
              key={idx}
              className={`w-16 h-16 relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                idx === current ? 'border-blue-400 scale-110 shadow-lg' : 'border-blue-200 hover:border-blue-300 hover:scale-105'
              }`}
              onClick={() => setCurrent(idx)}
            >
              <Image
                src={photo.startsWith('/uploads/') ? `http://localhost:4400${photo}` : photo}
                alt={`Miniature ${idx + 1}`}
                fill
                style={{ objectFit: 'cover' }}
                className={idx === current ? 'opacity-100' : 'opacity-70 hover:opacity-100'}
              />
            </div>
          ))}
          {validPhotos.length > 6 && (
            <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center text-blue-600 font-bold text-sm border-2 border-blue-200">
              +{validPhotos.length - 6}
            </div>
          )}
        </div>
      )}
    </div>
  );
};