from flask import Flask, request, jsonify
import pandas as pd
import numpy as np
import joblib
import datetime
from flask_cors import CORS

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# --- Load all saved components ---
model = joblib.load("rf_transaction_model.pkl")
tfidf = joblib.load("tfidf_vectorizer.pkl")
label_encoder = joblib.load("label_encoder.pkl")
month_encoder = joblib.load("month_encoder.pkl")
scaler = joblib.load("scaler.pkl")

# Define numeric and text columns
numeric_cols = ["Withdrawal", "Deposit", "Balance"]
text_col = "Description"

@app.route('/')
def home():
    return jsonify({"message": "Transaction Category Prediction API is running!"})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # --- 1️⃣ Get input JSON data ---
        d = request.get_json()
        data=d['transactions']
        # Expecting: list of transactions or single transaction
        df = pd.DataFrame(data if isinstance(data, list) else [data])

        # --- 2️⃣ Preprocessing ---
        # Handle missing or incorrect Date
        df["Date"] = pd.to_datetime(df["Date"], errors="coerce")
        df["Month"] = df["Date"].dt.strftime("%b").fillna("Jan")

        # Encode Month
        df["Month_encoded"] = month_encoder.transform(df["Month"])

        # TF-IDF for Description
        X_text = tfidf.transform(df[text_col].astype(str)).toarray()

        # Scale numeric features
        X_numeric = scaler.transform(df[numeric_cols])

        # Combine all features
        X_final = np.concatenate([X_numeric, X_text, df[["Month_encoded"]].values], axis=1)

        # --- 3️⃣ Prediction ---
        preds_encoded = model.predict(X_final)
        preds = label_encoder.inverse_transform(preds_encoded)

        df["Category"] = preds
        transactions = df[["Date", "Description", "Withdrawal", "Deposit", "Balance", "Category"]].to_dict(orient="records")

        # --- 5️⃣ Return response ---
        return jsonify({
            "status": "success",
            "total_predictions": len(preds),
            "transactions": transactions
        })

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

@app.route('/predict_summary', methods=['POST'])
def predict_summary():
    """
    Returns total Withdrawal per predicted category.
    """
    
    try:
         # --- 1️⃣ Get input JSON data ---
        d = request.get_json()
        data=d['transactions']

        # Expecting: list of transactions or single transaction
        df = pd.DataFrame(data if isinstance(data, list) else [data])

        # --- 2️⃣ Preprocessing ---
        # Handle missing or incorrect Date
        df["Date"] = pd.to_datetime(df["Date"], errors="coerce")
        df["Month"] = df["Date"].dt.strftime("%b").fillna("Jan")

        # Encode Month
        df["Month_encoded"] = month_encoder.transform(df["Month"])

        # TF-IDF for Description
        X_text = tfidf.transform(df[text_col].astype(str)).toarray()

        # Scale numeric features
        X_numeric = scaler.transform(df[numeric_cols])

        # Combine all features
        X_final = np.concatenate([X_numeric, X_text, df[["Month_encoded"]].values], axis=1)

        # --- 3️⃣ Prediction ---
        preds_encoded = model.predict(X_final)
        preds = label_encoder.inverse_transform(preds_encoded)

        df["Category"] = preds
        transactions = df[["Date", "Description", "Withdrawal", "Deposit", "Balance", "Category"]].to_dict(orient="records")

        # Group by category and sum withdrawals
        summary = df.groupby("Category")["Withdrawal"].sum().to_dict()

        return jsonify({"withdrawal_summary": summary})

    except Exception as e:
        return jsonify({"error": str(e)}), 400

# Run the app
if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=8000)
