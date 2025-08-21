'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';

export default function ConnexionPage() {  // Changé le nom du composant
    const router = useRouter();

    const initialValues = {
        email: '',
        mot_de_passe: '',  // Changé pour correspondre à la BD
    };

    const validationSchema = Yup.object({
        email: Yup.string()
            .email('Email invalide')
            .required('L\'email est requis'),
        mot_de_passe: Yup.string()  // Changé ici aussi
            .min(6, 'Le mot de passe doit contenir au moins 6 caractères')
            .required('Le mot de passe est requis'),
    });

    const handleSubmit = async (values: typeof initialValues, { setSubmitting }: { setSubmitting: (isSubmitting: boolean) => void }) => {
    try {
        console.log('Tentative de connexion...', { email: values.email });
        
        const res = await axios.post('http://localhost:4400/userlogin', values, {
            withCredentials: true,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            timeout: 5000
        });

        if (res.data.Error === true) {
            alert(res.data.Message);
            return;
        }

        // Stockage du token et autres informations utiles
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('userId', res.data.currUser);
        localStorage.setItem('email', res.data.email);

        // Message de succès et redirection
        alert('Connexion réussie !');
        await router.push('/Accueil');  // Ajout de await pour s'assurer que la redirection est terminée
        router.refresh();  // Rafraîchir la page pour mettre à jour l'état
        
    } catch (err: any) {
        console.error('Erreur détaillée:', {
            message: err.message,
            response: err.response?.data,
            status: err.response?.status
        });
        
        if (err.code === 'ECONNABORTED') {
            alert('La connexion au serveur a échoué (timeout)');
        } else if (err.response) {
            alert(`Erreur : ${err.response.data.Message || 'Erreur inconnue'}`);
        } else {
            alert('Impossible de contacter le serveur. Vérifiez qu\'il est démarré.');
        }
    } finally {
        setSubmitting(false);
    }
};

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Connexion</h2>

                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                >
                    {({ isSubmitting }) => (
                        <Form className="space-y-4">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <Field
                                    id="email"
                                    name="email"
                                    type="email"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    placeholder="votre@email.com"
                                />
                                <ErrorMessage
                                    name="email"
                                    component="div"
                                    className="text-sm text-red-500 mt-1"
                                />
                            </div>

                            <div>
                                <label htmlFor="mot_de_passe" className="block text-sm font-medium text-gray-700 mb-1">
                                    Mot de passe
                                </label>
                                <Field
                                    id="mot_de_passe"
                                    name="mot_de_passe"
                                    type="password"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    placeholder="••••••••"
                                />
                                <ErrorMessage
                                    name="mot_de_passe"
                                    component="div"
                                    className="text-sm text-red-500 mt-1"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition-colors"
                            >
                                {isSubmitting ? 'Connexion en cours...' : 'Se connecter'}
                            </button>
                        </Form>
                    )}
                </Formik>

                <div className="mt-6 text-center text-sm text-gray-600">
                    Pas de compte ?{' '}
                    <Link href="/inscription" className="text-indigo-600 hover:text-indigo-500 font-medium">
                        S'inscrire
                    </Link>
                </div>
            </div>
        </div>
    );
}