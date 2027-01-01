from sqlalchemy import inspect, text

from app.database.db import engine, Base
from app.models.user import User
from app.models.set import Set
from app.models.generated_set import GeneratedSet
from app.models.generated_set_track import GeneratedSetTrack


def init_db():
    Base.metadata.create_all(bind=engine)

    inspector = inspect(engine)
    if inspector.has_table("sets"):
        columns = {column["name"] for column in inspector.get_columns("sets")}
        if "created_at" not in columns:
            with engine.begin() as conn:
                if conn.dialect.name == "postgresql":
                    conn.execute(text("ALTER TABLE sets ADD COLUMN created_at TIMESTAMP WITH TIME ZONE"))
                elif conn.dialect.name == "sqlite":
                    conn.execute(text("ALTER TABLE sets ADD COLUMN created_at DATETIME"))

    # Ensure the test database also has the column when using the same app context
    if engine.url.get_backend_name() == "sqlite":
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE IF EXISTS sets ADD COLUMN created_at DATETIME"))


if __name__ == "__main__":
    init_db()
