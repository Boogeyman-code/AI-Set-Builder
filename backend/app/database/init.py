from app.models import studio
from app.database.db import Base, engine
from app.models import user, subscription
from app.models import set as dj_set

if __name__ == "__main__":
    Base.metadata.create_all(engine)
