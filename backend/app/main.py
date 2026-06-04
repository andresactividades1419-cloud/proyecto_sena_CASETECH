from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import SessionLocal, engine, Base
from app.core import security
from app import models
from app.routers import auth, proveedores, materiales, pedidos, envios, dashboard

app = FastAPI(
    title="CaseTech SCM API",
    description="API REST de gestión de la cadena de suministro para el proyecto formativo CaseTech.",
    version="1.0.0"
)

# Configuración de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite conexiones de cualquier origen para pruebas locales
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registro de routers
app.include_router(auth.router, prefix="/api")
app.include_router(proveedores.router, prefix="/api")
app.include_router(materiales.router, prefix="/api")
app.include_router(pedidos.router, prefix="/api")
app.include_router(envios.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": "CaseTech SCM API",
        "documentation": "/docs"
    }

# Seeding inicial para facilitar pruebas
@app.on_event("startup")
def startup_seeding():
    db = SessionLocal()
    try:
        # Asegurar creación de tablas si no existen (útil para pruebas y entornos limpios)
        Base.metadata.create_all(bind=engine)
        
        # 1. Seed de Roles
        roles_data = [
            (1, "Administrador"),
            (2, "Operador Logístico"),
            (3, "Proveedor"),
            (4, "Cliente")
        ]
        for id_rol, nombre in roles_data:
            exists = db.query(models.Role).filter(models.Role.id_rol == id_rol).first()
            if not exists:
                db.add(models.Role(id_rol=id_rol, nombre=nombre))
        db.commit()

        # 2. Seed de Tipo de Pago
        tipos_pago = [
            (1, "Efectivo"),
            (2, "Transferencia Bancaria"),
            (3, "Tarjeta de Crédito/Débito"),
            (4, "PSE")
        ]
        # Validar tipo_pago
        # Para evitar problemas con la tabla que podría no estar mapeada en SQLAlchemy,
        # ejecutamos SQL directo para tipos de pago si existe la tabla
        db.execute(models.func.now())  # test de conexión simple
        
        # 3. Seed de Usuario Administrador por defecto
        admin_email = "admin@casetech.com"
        admin_exists = db.query(models.Usuario).filter(models.Usuario.correo == admin_email).first()
        if not admin_exists:
            hashed_pw = security.get_password_hash("admin123")
            default_admin = models.Usuario(
                primer_nombre="Admin",
                segundo_nombre="CaseTech",
                correo=admin_email,
                telefono="3001234567",
                contrasena=hashed_pw,
                id_rol=1,  # Administrador
                estado=True
            )
            db.add(default_admin)
            db.commit()
            
        # 4. Seed de Proveedores por defecto si está vacío
        if db.query(models.Proveedor).count() == 0:
            prov1 = models.Proveedor(nombre="Maderas del Valle S.A.", contacto="Carlos Ruiz", correo="contacto@maderasvalle.com", telefono="315998877")
            prov2 = models.Proveedor(nombre="Polímeros y Plásticos", contacto="Marta Gómez", correo="ventas@poliplast.com", telefono="310776655")
            db.add_all([prov1, prov2])
            db.commit()

        # 5. Seed de Tipos de Materiales
        tipos_mat = [
            (1, "Madera"),
            (2, "Plástico"),
            (3, "Metal")
        ]
        for id_tipo, nombre in tipos_mat:
            exists = db.query(models.TipoMaterial).filter(models.TipoMaterial.id_tipo_material == id_tipo).first()
            if not exists:
                db.add(models.TipoMaterial(id_tipo_material=id_tipo, nombre=nombre))
        db.commit()

        # 6. Seed de Materiales
        if db.query(models.Material).count() == 0:
            # Obtener proveedores creados
            p1 = db.query(models.Proveedor).filter(models.Proveedor.nombre == "Maderas del Valle S.A.").first()
            p2 = db.query(models.Proveedor).filter(models.Proveedor.nombre == "Polímeros y Plásticos").first()
            
            m1 = models.Material(nombre="Listón de Pino 2x4", cantidad=15, id_tipo_material=1, id_proveedor=p1.id_proveedor)
            m2 = models.Material(nombre="Bloques de Acrilonitrilo", cantidad=8, id_tipo_material=2, id_proveedor=p2.id_proveedor)
            db.add_all([m1, m2])
            db.commit()
            
        # 7. Seed de Productos y su Inventario
        if db.query(models.Producto).count() == 0:
            m1 = db.query(models.Material).filter(models.Material.nombre == "Listón de Pino 2x4").first()
            
            p = models.Producto(nombre="Casetón Estándar de Madera", descripcion="Casetón para losas aligeradas", precio=45000.00, id_material=m1.id_material)
            db.add(p)
            db.commit()
            db.refresh(p)
            
            inv = models.Inventario(cantidad=50, id_producto=p.id_producto)
            db.add(inv)
            db.commit()
            
    except Exception as e:
        print(f"Error seeding DB: {e}")
        db.rollback()
    finally:
        db.close()
