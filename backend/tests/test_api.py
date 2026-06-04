import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.core.database import Base, get_db

# Base de datos SQLite local para pruebas independientes
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="module")
def db_test():
    # Crear esquema
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        from app import models
        from app.core import security
        
        # Seed de roles
        r = models.Role(id_rol=1, nombre="Administrador")
        db.add(r)
        
        # Seed de usuario
        u = models.Usuario(
            primer_nombre="Admin",
            segundo_nombre="Test",
            correo="admin@casetech.com",
            contrasena=security.get_password_hash("admin123"),
            id_rol=1,
            estado=True
        )
        db.add(u)
        
        # Seed de proveedores
        p = models.Proveedor(
            nombre="Proveedor Test",
            contacto="Juan Perez",
            correo="juan@testprov.com",
            telefono="5551234"
        )
        db.add(p)
        db.commit()
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="module")
def client(db_test):
    def override_get_db():
        try:
            yield db_test
        finally:
            pass
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


# =========================================================================
# PRUEBAS DE AUTENTICACIÓN
# =========================================================================

def test_login_success(client):
    response = client.post(
        "/api/auth/login",
        data={"username": "admin@casetech.com", "password": "admin123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["correo"] == "admin@casetech.com"

def test_login_invalid_password(client):
    response = client.post(
        "/api/auth/login",
        data={"username": "admin@casetech.com", "password": "wrongpassword"}
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Correo o contraseña incorrectos."

def test_login_user_not_found(client):
    response = client.post(
        "/api/auth/login",
        data={"username": "notfound@casetech.com", "password": "admin123"}
    )
    assert response.status_code == 401


# =========================================================================
# PRUEBAS DE ENDPOINTS PROTEGIDOS (PROVEEDORES)
# =========================================================================

def test_get_proveedores_unauthorized(client):
    response = client.get("/api/proveedores/")
    assert response.status_code == 401

def test_get_proveedores_authorized(client):
    # Primero obtenemos el token
    login_resp = client.post(
        "/api/auth/login",
        data={"username": "admin@casetech.com", "password": "admin123"}
    )
    token = login_resp.json()["access_token"]
    
    # Hacer petición con cabecera de autorización
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/proveedores/", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert data[0]["nombre"] == "Proveedor Test"
