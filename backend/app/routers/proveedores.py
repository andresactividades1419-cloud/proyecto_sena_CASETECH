from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core import security
from app import models, schemas

router = APIRouter(prefix="/proveedores", tags=["Proveedores"])

@router.get("/", response_model=List[schemas.ProveedorResponse])
def get_proveedores(
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Obtiene la lista de todos los proveedores registrados."""
    return db.query(models.Proveedor).all()


@router.post("/", response_model=schemas.ProveedorResponse, status_code=status.HTTP_201_CREATED)
def create_proveedor(
    proveedor: schemas.ProveedorCreate,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Crea un nuevo proveedor en el sistema."""
    new_prov = models.Proveedor(
        nombre=proveedor.nombre,
        contacto=proveedor.contacto,
        correo=proveedor.correo,
        telefono=proveedor.telefono
    )
    db.add(new_prov)
    db.commit()
    db.refresh(new_prov)
    return new_prov


@router.get("/{id_proveedor}", response_model=schemas.ProveedorResponse)
def get_proveedor_by_id(
    id_proveedor: int,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Obtiene los detalles de un proveedor específico por su ID."""
    prov = db.query(models.Proveedor).filter(models.Proveedor.id_proveedor == id_proveedor).first()
    if not prov:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proveedor con ID {id_proveedor} no encontrado."
        )
    return prov


@router.put("/{id_proveedor}", response_model=schemas.ProveedorResponse)
def update_proveedor(
    id_proveedor: int,
    proveedor: schemas.ProveedorUpdate,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Actualiza la información de un proveedor existente."""
    prov = db.query(models.Proveedor).filter(models.Proveedor.id_proveedor == id_proveedor).first()
    if not prov:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proveedor con ID {id_proveedor} no encontrado."
        )
    
    # Actualizar solo los campos que vienen en la petición
    for key, value in proveedor.model_dump(exclude_unset=True).items():
        setattr(prov, key, value)
        
    db.commit()
    db.refresh(prov)
    return prov


@router.delete("/{id_proveedor}", status_code=status.HTTP_204_NO_CONTENT)
def delete_proveedor(
    id_proveedor: int,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Elimina un proveedor por su ID, validando que no tenga materiales asociados."""
    prov = db.query(models.Proveedor).filter(models.Proveedor.id_proveedor == id_proveedor).first()
    if not prov:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proveedor con ID {id_proveedor} no encontrado."
        )
        
    # Validar si tiene materiales asociados (evitar error de restricción de clave foránea)
    material_asociado = db.query(models.Material).filter(models.Material.id_proveedor == id_proveedor).first()
    if material_asociado:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar el proveedor porque tiene materiales vinculados a su catálogo."
        )
        
    db.delete(prov)
    db.commit()
    return
