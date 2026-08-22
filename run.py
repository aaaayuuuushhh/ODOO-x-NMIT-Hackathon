import os
from dotenv import load_dotenv

# Load .env FIRST — override=True ensures .env values always win
# even if the variable was already set to empty in the parent environment
load_dotenv(override=True)

from backend.app import create_app, db

app = create_app(os.getenv('FLASK_ENV', 'development'))

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=app.config.get('DEBUG', True))
