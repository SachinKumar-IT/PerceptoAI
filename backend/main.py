import google.generativeai as genai
import joblib
import os
from flask import Flask, request, jsonify, render_template_string
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=api_key)
gemini_model = genai.GenerativeModel('gemini-pro')

def get_scores_from_gemini(user_query: str):
    prompt = f"""
    Analyze user preference: "{user_query}"
    Rate 1-5: Visual (colors/beauty), Olfactory (smells/memory)
    Return only: 4,2 (comma separated)
    """
    try:
        response = gemini_model.generate_content(prompt)
        scores = response.text.strip().split(',')
        return int(scores[0]), int(scores[1])
    except Exception as e:
        print(f"Gemini Error: {e}")
        return 3, 3 # Fallback

app = Flask(__name__)
CORS(app) # Enable CORS for frontend integration

# Load ML model
try:
    # Model is in root directory, running from root
    ml_model = joblib.load('perfume_perception_model.pkl')
except Exception as e:
    print(f"Model Load Error: {e}")
    ml_model = None

scents = ['Lemon Fresh', 'Smoky', 'Rose Garden', 'Ocean Breeze']

@app.route('/scent-quiz', methods=['POST'])
def scent_quiz():
    data = request.get_json()
    scores = data.get('scores') # [visual, olfactory]
    user_query = data.get('query', '')
    
    if scores and len(scores) == 2:
        v_score, o_score = scores[0], scores[1]
    elif user_query:
        v_score, o_score = get_scores_from_gemini(user_query)
    else:
        return jsonify({"status": "error", "message": "Scores or Query required"}), 400
    
    if ml_model:
        # User's logic uses lowest number as highest rank (1 is top)
        # model.predict returns [[rank_lemon, rank_smoky, rank_rose, rank_ocean]]
        prediction = ml_model.predict([[v_score, o_score]])[0]
        # Sort scents by their predicted rank (lowest rank first)
        scent_ranks = list(zip(scents, prediction))
        arranged_scents = [s[0] for s in sorted(scent_ranks, key=lambda x: x[1])]
    else:
        # Fallback if model not loaded
        arranged_scents = scents
    
    return jsonify({
        "status": "success",
        "user_perception": {"visual": v_score, "olfactory": o_score},
        "arranged_scents": arranged_scents,
        "tryon_url": f"/virtual-scent-tryon?scents={','.join(arranged_scents)}&query={user_query or 'Personalized Quiz'}"
    })

@app.route('/virtual-scent-tryon')
def virtual_tryon():
    return render_template_string("""
    <!DOCTYPE html>
    <html>
    <head>
        <title>Virtual Scent Try-On</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Poppins:wght@300;400;600&display=swap" rel="stylesheet">
        <style>
            body { 
                margin: 0; 
                font-family: 'Poppins', sans-serif; 
                background: #fdfaf5; 
                color: #222;
                display: flex;
                flex-direction: column;
                align-items: center;
                min-height: 100vh;
            }
            .header {
                padding: 2rem;
                text-align: center;
            }
            h1 { 
                font-family: 'Playfair Display', serif;
                font-size: 3rem;
                margin-bottom: 1rem;
                color: #111;
            }
            .container {
                position: relative;
                width: 90%;
                max-width: 800px;
                background: white;
                padding: 2rem;
                border-radius: 30px;
                box-shadow: 0 20px 50px rgba(0,0,0,0.05);
                margin-bottom: 3rem;
            }
            #video { 
                width: 100%; 
                border-radius: 20px;
                background: #000;
            }
            #canvas { 
                position: absolute; 
                top: 2rem; 
                left: 2rem; 
                width: calc(100% - 4rem);
                pointer-events: none;
            }
            .scent-list {
                margin-top: 2rem;
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 1.5rem;
                width: 100%;
            }
            .scent-item {
                background: #fff;
                padding: 1.5rem;
                border-radius: 20px;
                text-align: center;
                border: 1px solid rgba(212, 175, 55, 0.2);
                transition: 0.3s;
            }
            .scent-item.active {
                border-color: #d4af37;
                background: #f9f5f0;
                transform: translateY(-5px);
                box-shadow: 0 10px 30px rgba(212, 175, 55, 0.2);
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Virtual Scent Experience</h1>
            <p>Based on your preference: <span id="user-query"></span></p>
        </div>
        
        <div class="container">
            <video id="video" autoplay playsinline></video>
            <canvas id="canvas"></canvas>
            
            <div class="scent-list" id="perfume-list"></div>
        </div>

        <script>
            const urlParams = new URLSearchParams(window.location.search);
            const arrangedScents = urlParams.get('scents')?.split(',') || [];
            const query = urlParams.get('query') || '';

            document.getElementById('user-query').textContent = query;

            const listContainer = document.getElementById('perfume-list');
            arrangedScents.forEach((scent, index) => {
                const div = document.createElement('div');
                div.className = 'scent-item' + (index === 0 ? ' active' : '');
                div.innerHTML = `<strong>${scent}</strong><br><small>Recommended</small>`;
                listContainer.appendChild(div);
            });

            // Camera Setup
            const video = document.getElementById('video');
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                navigator.mediaDevices.getUserMedia({ video: true }).then(stream => {
                    video.srcObject = stream;
                    video.play();
                });
            }
        </script>
    </body>
    </html>
    """)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
