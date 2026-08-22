import click
from flask.cli import with_appcontext
from backend.app.services.db_sync import sync_database, seed_database, get_database_sync_summary

@click.command('db-sync')
@with_appcontext
def sync_db_command():
    """Synchronize database tables with backend SQLAlchemy models."""
    click.echo("Synchronizing database schema...")
    success, msg = sync_database()
    if success:
        click.echo(click.style(f"SUCCESS: {msg}", fg='green'))
    else:
        click.echo(click.style(f"ERROR: {msg}", fg='red'))

@click.command('db-seed')
@click.option('--force', is_flag=True, help='Force seeding even if data exists')
@with_appcontext
def seed_db_command(force):
    """Seed database with initial sample data."""
    click.echo("Seeding initial database records...")
    success, msg = seed_database(force=force)
    if success:
        click.echo(click.style(f"SUCCESS: {msg}", fg='green'))
    else:
        click.echo(click.style(f"ERROR: {msg}", fg='red'))

@click.command('db-status')
@with_appcontext
def status_db_command():
    """Check database sync status and record counts."""
    success, result = get_database_sync_summary()
    if success:
        click.echo("Database Sync Summary:")
        for k, v in result.items():
            click.echo(f"  {k}: {v}")
    else:
        click.echo(click.style(f"ERROR: {result}", fg='red'))

def register_commands(app):
    app.cli.add_command(sync_db_command)
    app.cli.add_command(seed_db_command)
    app.cli.add_command(status_db_command)
