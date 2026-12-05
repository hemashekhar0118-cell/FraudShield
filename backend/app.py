from flask import Flask, request, jsonify
from flask_cors import CORS
from urllib.parse import urlparse
import re

app = Flask(__name__)

CORS(app, resources={
    r"/api/*": {
        "origins": [
            "https://hemashekhar0118-cell.github.io"
        ]
    }
})


@app.route("/")
def home():
    return jsonify({
        "message": "FraudShield backend is running!"
    })


@app.route("/health")
def health():
    return jsonify({"status": "healthy"})


def analyze_text(text):
    keywords = [
        "urgent", "verify your account", "otp",
        "password", "bank account", "click here",
        "prize", "lottery", "blocked account",
        "send money", "upi pin"
    ]

    found = [
        word for word in keywords
        if word in text.lower()
    ]

    score = min(len(found) * 15, 100)

    if score >= 45:
        risk = "High"
    elif score >= 15:
        risk = "Medium"
    else:
        risk = "Low"

    return {
        "risk": risk,
        "score": score,
        "indicators": found,
        "message": "This is a rule-based preliminary check, not a verified fraud determination."
    }


@app.route("/api/analyze", methods=["POST"])
def analyze():
    data = request.get_json(silent=True) or {}

    text = data.get("text", "")
    scan_type = data.get("type", "message")

    if not isinstance(text, str) or not text.strip():
        return jsonify({"error": "Please enter text to analyze."}), 400

    if len(text) > 5000:
        return jsonify({"error": "Input is too long."}), 400

    if scan_type == "url":
        parsed = urlparse(text.strip())
        indicators = []

        if parsed.scheme != "https":
            indicators.append("Not using HTTPS")

        if not parsed.hostname:
            indicators.append("Invalid URL")
        elif "xn--" in parsed.hostname:
            indicators.append("Internationalized domain name")

        return jsonify({
            "risk": "Medium" if indicators else "Low",
            "score": min(len(indicators) * 30, 100),
            "indicators": indicators,
            "message": "Basic URL checks only; this does not verify live website reputation."
        })

    return jsonify(analyze_text(text))


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
