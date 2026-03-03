from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, JSON, ForeignKey, Enum
from sqlalchemy.orm import relationship, declarative_base
from datetime import datetime
import enum

Base = declarative_base()


class ArticleType(str, enum.Enum):
    advisory = "advisory"
    case = "case"
    awareness = "awareness"


class Region(Base):
    __tablename__ = "regions"
    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    code = Column(String(10), unique=True, nullable=False)
    flag_emoji = Column(String(10))
    language = Column(String(10), default="en")
    created_at = Column(DateTime, default=datetime.utcnow)

    articles = relationship("Article", back_populates="region")
    helplines = relationship("Helpline", back_populates="region")
    portals = relationship("Portal", back_populates="region")


class Article(Base):
    __tablename__ = "articles"
    id = Column(Integer, primary_key=True)
    region_id = Column(Integer, ForeignKey("regions.id"), nullable=False)
    title = Column(String(500), nullable=False)
    url = Column(String(1000), unique=True, nullable=False)
    source = Column(String(200))
    source_logo = Column(String(500))
    article_type = Column(String(50), default="advisory")
    summary = Column(Text)
    published_at = Column(DateTime)
    fetched_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    region = relationship("Region", back_populates="articles")


class Helpline(Base):
    __tablename__ = "helplines"
    id = Column(Integer, primary_key=True)
    region_id = Column(Integer, ForeignKey("regions.id"), nullable=False)
    name = Column(String(200), nullable=False)
    purpose = Column(String(500))
    phone = Column(String(50))
    email = Column(String(200))
    website = Column(String(500))
    availability = Column(String(100), default="24/7")
    is_emergency = Column(Boolean, default=False)
    last_verified = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    region = relationship("Region", back_populates="helplines")


class Portal(Base):
    __tablename__ = "portals"
    id = Column(Integer, primary_key=True)
    region_id = Column(Integer, ForeignKey("regions.id"), nullable=False)
    name = Column(String(200), nullable=False)
    url = Column(String(500), nullable=False)
    description = Column(Text)
    use_cases = Column(JSON, default=list)
    is_official = Column(Boolean, default=True)
    icon = Column(String(100))
    is_active = Column(Boolean, default=True)

    region = relationship("Region", back_populates="portals")


class ChatLog(Base):
    __tablename__ = "chat_logs"
    id = Column(Integer, primary_key=True)
    session_id = Column(String(100), nullable=False)
    region_code = Column(String(10))
    intent_category = Column(String(100))
    user_message_hash = Column(String(64))
    bot_response_length = Column(Integer)
    created_at = Column(DateTime, default=datetime.utcnow)
