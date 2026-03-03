from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./cyberplatform.db"
    OPENAI_API_KEY: Optional[str] = None
    GROQ_API_KEY: Optional[str] = None
    SECRET_KEY: str = "supersecretkey"
    SCRAPE_INTERVAL_HOURS: int = 6
    CACHE_TTL_SECONDS: int = 3600
    ENVIRONMENT: str = "development"

    class Config:
        env_file = ".env"


settings = Settings()
