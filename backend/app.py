from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

def calculer_dr(investissement, cash_flows):
    """Délai de récupération (sans actualisation)"""
    cumul = 0
    for i, cf in enumerate(cash_flows, start=1):
        cumul += cf
        if cumul >= investissement:
            if cf > 0:
                reste = investissement - (cumul - cf)
                return i - 1 + (reste / cf)
            else:
                return i
    return None  # Jamais remboursé

def calculer_ip(investissement, cash_flows):
    """Indice de profitabilité"""
    somme_cf = sum(cash_flows)
    return somme_cf / investissement if investissement > 0 else 0

@app.route('/calculer', methods=['POST'])
def calculer():
    data = request.get_json()
    
    investissement = float(data.get('investissement', 0))
    cash_flows = [float(cf) for cf in data.get('cash_flows', [])]
    
    dr = calculer_dr(investissement, cash_flows)
    ip = calculer_ip(investissement, cash_flows)
    
    return jsonify({
        'delai_recuperation': round(dr, 2) if dr else None,
        'indice_profitabilite': round(ip, 2),
        'somme_cash_flows': round(sum(cash_flows), 2)
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)