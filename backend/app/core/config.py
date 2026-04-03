from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # Banco
    DATABASE_URL: str = "postgresql://fiscaliza:fiscaliza123@localhost:5432/fiscaliza"

    # JWT
    SECRET_KEY: str = "troque-esta-chave-em-ambiente-real"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    ALLOWED_ORIGINS: list[str] = ["http://localhost:5173"]

    # Admin inicial
    DEFAULT_ADMIN_NAME: str = "Admin Fiscaliza"
    DEFAULT_ADMIN_EMAIL: str = "admin@fiscaliza.local"
    DEFAULT_ADMIN_PASSWORD: str = "Admin@123"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

settings = Settings()
