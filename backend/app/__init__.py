import os
import logging
from dotenv import load_dotenv
from flask import Flask

load_dotenv()
from backend.app.config import config_by_name
from backend.app.extensions import db, migrate, jwt, cors
from backend.app.common.errors import register_error_handlers
from backend.app.common.responses import error_response

def setup_logging(app):
    logging.basicConfig(
        level=logging.INFO if not app.debug else logging.DEBUG,
        format='%(asctime)s [%(levelname)s] in %(module)s: %(message)s'
    )
    app.logger.setLevel(logging.INFO if not app.debug else logging.DEBUG)

def setup_jwt_callbacks(jwt_manager):
    @jwt_manager.unauthorized_loader
    def missing_token_callback(error_string):
        return error_response(
            message="Authorization header missing or invalid token format",
            code="UNAUTHORIZED",
            status_code=401
        )

    @jwt_manager.invalid_token_loader
    def invalid_token_callback(error_string):
        return error_response(
            message="Invalid token signature or structure",
            code="INVALID_TOKEN",
            status_code=401
        )

    @jwt_manager.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return error_response(
            message="Token has expired",
            code="TOKEN_EXPIRED",
            status_code=401
        )

def create_app(config_name=None):
    if config_name is None:
        config_name = os.getenv('FLASK_ENV', 'development')

    frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'frontend'))
    app = Flask(__name__, static_folder=frontend_dir, static_url_path='')
    app.config.from_object(config_by_name.get(config_name, config_by_name['default']))

    @app.route('/')
    def serve_index():
        return app.send_static_file('index.html')

    # Setup Logging
    setup_logging(app)

    # Initialize Extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cors.init_app(app, origins=app.config.get('CORS_ORIGINS', '*'))

    # Setup JWT callbacks
    setup_jwt_callbacks(jwt)

    # Register Error Handlers
    register_error_handlers(app)

    # Import Models to register metadata
    import backend.app.models

    # Register CLI commands
    from backend.app.commands import register_commands
    register_commands(app)

    # Register Blueprints
    from backend.app.routes import (
        main_bp, auth_bp, employee_bp, attendance_bp, leave_bp, payroll_bp,
        notification_bp, document_bp
    )
    app.register_blueprint(main_bp, url_prefix='/api/v1')
    app.register_blueprint(auth_bp, url_prefix='/api/v1/auth')
    app.register_blueprint(employee_bp, url_prefix='/api/v1/employees')
    app.register_blueprint(attendance_bp, url_prefix='/api/v1/attendance')
    app.register_blueprint(leave_bp, url_prefix='/api/v1/leave')
    app.register_blueprint(payroll_bp, url_prefix='/api/v1/payroll')
    app.register_blueprint(notification_bp, url_prefix='/api/v1/notifications')
    app.register_blueprint(document_bp, url_prefix='/api/v1/documents')

    # Auto-sync tables in app context
    with app.app_context():
        from backend.app.services.db_sync import sync_database, seed_database
        sync_database()
        if app.config.get('ENV') == 'development' or app.config.get('DEBUG'):
            seed_database()

    app.logger.info(f"Dayflow application initialized under '{config_name}' environment.")
    return app
