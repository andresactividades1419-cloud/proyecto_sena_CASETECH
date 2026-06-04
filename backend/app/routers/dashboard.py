from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from typing import List, Dict, Any
from app.core.database import get_db
from app.core import security
from app import models, schemas

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats")
def get_stats(
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Retorna métricas clave para el panel del SCM."""
    total_proveedores = db.query(models.Proveedor).count()
    total_materiales = db.query(models.Material).count()
    total_pedidos = db.query(models.Pedido).count()
    
    # Calcular stock total en inventario de productos
    materiales_bajo_stock = db.query(models.Material).filter(models.Material.cantidad < 10).all()
    
    # Formatear lista de bajo stock
    bajo_stock_list = [
        {
            "id_material": m.id_material,
            "nombre": m.nombre,
            "cantidad": m.cantidad,
            "proveedor": m.proveedor.nombre if m.proveedor else "Sin proveedor"
        }
        for m in materiales_bajo_stock
    ]

    return {
        "total_proveedores": total_proveedores,
        "total_materiales": total_materiales,
        "total_pedidos": total_pedidos,
        "materiales_bajo_stock": bajo_stock_list
    }


@router.get("/productos", response_model=List[schemas.ProductoResponse])
def get_productos(
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Obtiene la lista de todos los productos en el catálogo."""
    return db.query(models.Producto).all()
