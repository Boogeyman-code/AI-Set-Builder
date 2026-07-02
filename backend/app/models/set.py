from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import ForeignKey

from app.database.db import Base



class Set(Base):

    __tablename__ = "sets"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    event_type = Column(String)

    genre = Column(String)

    duration = Column(String)

    crowd_type = Column(String)

    generated_set = Column(String)