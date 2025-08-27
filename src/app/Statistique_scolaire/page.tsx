'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title
} from 'chart.js';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title
);

interface Stats {
  totalFilles: number;
  totalGarcons: number;
  totalGeneral: number;
}

interface EvolutionData {
  annee: number;
  total: number;
  filles: number;
  garcons: number;
}

const StatistiqueScolaire = () => {
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [years, setYears] = useState<string[]>([]);
  const [stats, setStats] = useState({
    totalFilles: 0,
    totalGarcons: 0,
    totalGeneral: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startYear, setStartYear] = useState<string>("");
  const [endYear, setEndYear] = useState<string>("");
  const [evolutionData, setEvolutionData] = useState<EvolutionData[]>([]);
  const [evolutionLoading, setEvolutionLoading] = useState(false);

  // Fetch available years
 useEffect(() => {
    const fetchYears = async () => {
      try {
        const response = await axios.get('http://localhost:4400/api/annees');
        if (response.data.success) {
          const years = response.data.annees;
          setYears(years);
          // Set the most recent year as default if available
          if (years.length > 0) {
            setSelectedYear(years[0]);
          }
        }
      } catch (error) {
        console.error('Erreur:', error);
        setError('Impossible de charger les années disponibles');
      }
    };
    fetchYears();
  }, []);


  // Fetch statistics for selected year
useEffect(() => {
    const fetchStats = async () => {
      if (!selectedYear) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const response = await axios.get(`http://localhost:4400/api/stats/${selectedYear}`);
        if (response.data.success) {
          setStats(response.data.stats);
        }
      } catch (error) {
        console.error('Erreur:', error);
        setError('Impossible de charger les statistiques');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [selectedYear]);

  useEffect(() => {
    const fetchEvolutionData = async () => {
      if (!startYear || !endYear) return;
      
      setEvolutionLoading(true);
      try {
        const response = await axios.get(`http://localhost:4400/api/evolution/${startYear}/${endYear}`);
        if (response.data.success) {
          setEvolutionData(response.data.evolution);
        }
      } catch (error) {
        console.error('Erreur:', error);
        setError('Impossible de charger les données d\'évolution');
      } finally {
        setEvolutionLoading(false);
      }
    };

    if (startYear && endYear && parseInt(startYear) <= parseInt(endYear)) {
      fetchEvolutionData();
    }
  }, [startYear, endYear]);

   const handleYearChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newYear = event.target.value;
    setSelectedYear(newYear);
  };

  const lineData = {
  labels: evolutionData.map(d => d.annee.toString()),
  datasets: [
    {
      label: 'Total des enfants',
      data: evolutionData.map(d => d.total),
      borderColor: 'rgb(75, 192, 192)',
      backgroundColor: 'rgba(75, 192, 192, 0.2)',
      tension: 0.1
    },
    {
      label: 'Filles',
      data: evolutionData.map(d => d.filles),
      borderColor: 'rgb(255, 107, 107)', // Pink
      backgroundColor: 'rgba(255, 107, 107, 0.2)',
      tension: 0.1
    },
    {
      label: 'Garçons',
      data: evolutionData.map(d => d.garcons),
      borderColor: 'rgb(59, 130, 246)', // Blue-500
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      tension: 0.1
    }
  ]
};

    const lineOptions = {
  responsive: true,
  plugins: {
    legend: {
      position: 'top' as const,
    },
    title: {
      display: true,
      text: 'Évolution des effectifs par genre'
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      title: {
        display: true,
        text: 'Nombre d\'enfants'
      }
    },
    x: {
      title: {
        display: true,
        text: 'Année'
      }
    }
  }
};

  const pieData = {
    labels: ['Filles', 'Garçons'],
    datasets: [
      {
        data: [stats.totalFilles, stats.totalGarcons],
        backgroundColor: ['#FF6B6B', '#4ECDC4'],
        borderColor: ['#FF5252', '#45B7AF'],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      title: {
        display: true,
        text: 'Répartition par Genre',
        font: {
          size: 16
        }
      },
    },
  };

  return (
    <div className="p-30">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          Statistiques Scolaires
        </h1>

         {/* Year Selection with Error Handling */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sélectionner une année
          </label>
          <select
            value={selectedYear}
            onChange={handleYearChange}
            className="mt-1 block w-48 rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
            disabled={loading || years.length === 0}
          >
            {years.length === 0 && (
              <option value="">Aucune année disponible</option>
            )}
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-500"></div>
          </div>
        ) : (
          <>
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Total Filles</h3>
                <p className="text-3xl font-bold text-pink-500">{stats.totalFilles}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Total Garçons</h3>
                <p className="text-3xl font-bold text-blue-500">{stats.totalGarcons}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Total Général</h3>
                <p className="text-3xl font-bold text-green-500">{stats.totalGeneral}</p>
              </div>
            </div>

            {/* Pie Chart */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="w-full max-w-md mx-auto">
                <Pie data={pieData} options={options} />
              </div>
            </div>

            {/* Evolution Chart Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Évolution des Effectifs
          </h2>
          
          <div className="flex gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Année de début
              </label>
              <select
                value={startYear}
                onChange={(e) => setStartYear(e.target.value)}
                className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
              >
                <option value="">Sélectionner</option>
                {years.map((year) => (
                  <option key={`start-${year}`} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Année de fin
              </label>
              <select
                value={endYear}
                onChange={(e) => setEndYear(e.target.value)}
                className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-sky-500 focus:ring-sky-500"
              >
                <option value="">Sélectionner</option>
                {years
                  .filter(year => !startYear || parseInt(year) >= parseInt(startYear))
                  .map((year) => (
                    <option key={`end-${year}`} value={year}>
                      {year}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {evolutionLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-500"></div>
            </div>
          ) : (
            evolutionData.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <Line data={lineData} options={lineOptions} />
              </div>
            )
          )}
        </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StatistiqueScolaire;