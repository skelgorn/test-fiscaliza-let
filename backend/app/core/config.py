from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Banco
    DATABASE_URL: str = "postgresql://fiscaliza:fiscaliza123@localhost:5432/fiscaliza"

    # JWT
    SECRET_KEY: str = "sua-chave-secreta-troque-em-producao"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    ALLOWED_ORIGINS: list[str] = ["http://localhost:5173"]

    class Config:
        env_file = ".env"

settings = Settings()