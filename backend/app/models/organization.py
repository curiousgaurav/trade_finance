from sqlalchemy import Column, Integer, String
from app.database import Base

class Organization(Base):
    __tablename__ = "organizations"

    id = Column(Integer, primary_key=True)
    name = Column(String)
    type = Column(String)
    country = Column(String)