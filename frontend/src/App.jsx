import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [investissement, setInvestissement] = useState('');
  const [cashFlows, setCashFlows] = useState(['', '', '', '', '']);
  const [resultats, setResultats] = useState(null);

  const handleCashFlowChange = (index, value) => {
    const newCashFlows = [...cashFlows];
    newCashFlows[index] = value;
    setCashFlows(newCashFlows);
  };

  const ajouterAnnee = () => {
    setCashFlows([...cashFlows, '']);
  };

  const supprimerAnnee = () => {
    if (cashFlows.length > 1) {
      const newCashFlows = [...cashFlows];
      newCashFlows.pop();
      setCashFlows(newCashFlows);
    }
  };

  const calculer = async () => {
    const invest = parseFloat(investissement);
    const flows = cashFlows.filter(cf => cf !== '').map(cf => parseFloat(cf));

    if (isNaN(invest) || invest <= 0) {
      alert('Veuillez saisir un investissement valide');
      return;
    }

    if (flows.length === 0 || flows.some(isNaN)) {
      alert('Veuillez saisir des cash-flows valides');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/calculer', {
        investissement: invest,
        cash_flows: flows
      });
      setResultats(response.data);
    } catch (error) {
      console.error('Erreur API:', error);
      alert('Erreur de connexion au serveur. Vérifiez que le backend est lancé sur le port 5000.');
    }
  };

  return (
    <div className="container">
      <h1>📊 Calcul DR / IP (sans actualisation)</h1>

      <div className="row">
        {/* Colonne gauche - Formulaire */}
        <div className="col-left">
          <div className="section">
            <label>Investissement initial (€) :</label>
            <input
              type="number"
              value={investissement}
              onChange={(e) => setInvestissement(e.target.value)}
              placeholder="Ex: 100000"
            />
          </div>

          <div className="section">
            <label>Cash-flows par année (€) :</label>
            {cashFlows.map((cf, index) => (
              <input
                key={index}
                type="number"
                value={cf}
                onChange={(e) => handleCashFlowChange(index, e.target.value)}
                placeholder={`Année ${index + 1}`}
              />
            ))}
            <div className="button-group">
              <button onClick={ajouterAnnee}>+ Ajouter une année</button>
              <button onClick={supprimerAnnee}>- Supprimer la dernière année</button>
            </div>
          </div>

          <button className="calculer-btn" onClick={calculer}>
            Calculer DR et IP
          </button>
        </div>

        {/* Colonne droite - Résultats */}
        <div className="col-right">
          {resultats ? (
            <div className="resultats">
              <h2>📈 Résultats</h2>
              <p>
                <strong>Délai de récupération (DR) :</strong><br />
                {resultats.delai_recuperation
                  ? `${resultats.delai_recuperation} ans`
                  : 'Jamais remboursé'}
              </p>
              <p>
                <strong>Indice de profitabilité (IP) :</strong><br />
                {resultats.indice_profitabilite}
              </p>
              <p>
                <strong>Somme des cash-flows :</strong><br />
                {resultats.somme_cash_flows.toLocaleString()} €
              </p>
              <p className={resultats.indice_profitabilite >= 1 ? 'positif' : 'negatif'}>
                {resultats.indice_profitabilite >= 1
                  ? '✅ Projet rentable (IP ≥ 1)'
                  : '❌ Projet non rentable (IP < 1)'}
              </p>
            </div>
          ) : (
            <div className="resultats vide">
              <p>📋 Les résultats apparaîtront ici après calcul</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;