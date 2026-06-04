import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.exc import OperationalError
from app.core.config import settings

# Intentar conectar a la base de datos configurada (PostgreSQL)
try:
    # Agregamos un timeout corto de 3 segundos para que no se congele si PostgreSQL no está disponible
    if "postgresql" in settings.DATABASE_URL:
        engine = create_engine(settings.DATABASE_URL, connect_args={"connect_timeout": 3})
    else:
        engine = create_engine(settings.DATABASE_URL)
        
    # Validar la conexión de forma proactiva
    with engine.connect() as conn:
        pass
except (OperationalError, Exception) as e:
    print("\n" + "="*80)
    print("[FALLBACK] No se pudo conectar a la base de datos PostgreSQL.")
    print("Detalle del error:", str(e))
    print("Iniciando fallback automático con base de datos local SQLite ('database.db')...")
    print("="*80 + "\n")
    
    # Crear ruta de archivo SQLite en la carpeta del proyecto
    db_file_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../database.db"))
    engine = create_engine(f"sqlite:///{db_file_path}", connect_args={"check_same_thread": False})

# Crear sesión local transaccional
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Clase base declarativa para modelos SQLAlchemy
Base = declarative_base()

# Dependencia para inyección en los endpoints
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
