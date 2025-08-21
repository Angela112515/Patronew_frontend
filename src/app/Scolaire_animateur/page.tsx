import React from 'react'

const page = () => {
  // Sample data - replace with your actual data
  const students = [
    {
      id: 1,
      nom: "Doe",
      prenom: "John",
      age: 10,
      classe: "5ème",
      dateNaissance: "2014-05-15"
    },
    // Add more students here
  ]

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6 text-sky-700">Tableau de Bord - Animateurs</h1>
      
      <div className="overflow-x-auto">
        <table className="table table-zebra w-full bg-white shadow-lg rounded-lg">
          {/* Table Header */}
          <thead>
            <tr className="bg-sky-100">
              <th className="px-4 py-3 text-left">Nom</th>
              <th className="px-4 py-3 text-left">Prénom</th>
              <th className="px-4 py-3 text-left">Âge</th>
              <th className="px-4 py-3 text-left">Fonction</th>
              <th className="px-4 py-3 text-left">Date de Naissance</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          
          {/* Table Body */}
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="hover:bg-sky-50">
                <td className="px-4 py-3">{student.nom}</td>
                <td className="px-4 py-3">{student.prenom}</td>
                <td className="px-4 py-3">{student.age}</td>
                <td className="px-4 py-3">{student.classe}</td>
                <td className="px-4 py-3">{student.dateNaissance}</td>
                <td className="px-4 py-3">
                  <button className="btn btn-sm bg-sky-500 text-white mr-2 hover:bg-sky-600">
                    Modifier
                  </button>
                  <button className="btn btn-sm bg-pink-400 text-white hover:bg-pink-500">
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add New Student Button */}
      <div className="mt-6">
        <button className="btn bg-sky-500 text-white hover:bg-sky-600">
          Ajouter un animateur
        </button>
      </div>
    </div>
  )
}

export default page