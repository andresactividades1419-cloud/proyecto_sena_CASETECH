from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List
from app.core.database import get_db
from app.core import security
from app import models, schemas

router = APIRouter(prefix="/materiales", tags=["Materiales"])

@router.get("/", response_model=List[schemas.MaterialResponse])
def get_materiales(
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Obtiene la lista de materiales con sus proveedores y tipos asociados."""
    return db.query(models.Material)\
             .options(joinedload(models.Material.tipo_material), joinedload(models.Material.proveedor))\
             .all()


@router.get("/tipos", response_model=List[schemas.TipoMaterialResponse])
def get_tipos_material(
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Obtiene la lista de los tipos de materiales configurados."""
    return db.query(models.TipoMaterial).all()


@router.post("/", response_model=schemas.MaterialResponse, status_code=status.HTTP_201_CREATED)
def create_material(
    material: schemas.MaterialCreate,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Registra un nuevo material en el catálogo."""
    # Validar que exista el tipo de material
    tipo = db.query(models.TipoMaterial).filter(models.TipoMaterial.id_tipo_material == material.id_tipo_material).first()
    if not tipo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"El tipo de material con ID {material.id_tipo_material} no existe."
        )

    # Validar que exista el proveedor
    prov = db.query(models.Proveedor).filter(models.Proveedor.id_proveedor == material.id_proveedor).first()
    if not prov:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"El proveedor con ID {material.id_proveedor} no existe."
        )

    new_mat = models.Material(
        nombre=material.nombre,
        cantidad=material.cantidad,
        id_tipo_material=material.id_tipo_material,
        id_proveedor=material.id_proveedor
    )
    db.add(new_mat)
    db.commit()
    db.refresh(new_mat)
    
    # Cargar relaciones antes de retornar
    return db.query(models.Material)\
             .options(joinedload(models.Material.tipo_material), joinedload(models.Material.proveedor))\
             .filter(models.Material.id_material == new_mat.id_material).first()


@router.get("/{id_material}", response_model=schemas.MaterialResponse)
def get_material_by_id(
    id_material: int,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Obtiene un material por su ID."""
    mat = db.query(models.Material)\
            .options(joinedload(models.Material.tipo_material), joinedload(models.Material.proveedor))\
            .filter(models.Material.id_material == id_material).first()
    if not mat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Material con ID {id_material} no encontrado."
        )
    return mat


@router.put("/{id_material}", response_model=schemas.MaterialResponse)
def update_material(
    id_material: int,
    material: schemas.MaterialUpdate,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Actualiza los datos de un material existente."""
    mat = db.query(models.Material).filter(models.Material.id_material == id_material).first()
    if not mat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Material con ID {id_material} no encontrado."
        )
        
    if material.id_tipo_material is not None:
        tipo = db.query(models.TipoMaterial).filter(models.TipoMaterial.id_tipo_material == material.id_tipo_material).first()
        if not tipo:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El tipo de material especificado no existe.")
            
    if material.id_proveedor is not None:
        prov = db.query(models.Proveedor).filter(models.Proveedor.id_proveedor == material.id_proveedor).first()
        if not prov:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El proveedor especificado no existe.")

    for key, value in material.model_dump(exclude_unset=True).items():
        setattr(mat, key, value)
        
    db.commit()
    
    return db.query(models.Material)\
             .options(joinedload(models.Material.tipo_material), joinedload(models.Material.proveedor))\
             .filter(models.Material.id_material == id_material).first()


@router.delete("/{id_material}", status_code=status.HTTP_204_NO_CONTENT)
def delete_material(
    id_material: int,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Elimina un material por su ID, validando que no esté asociado a productos."""
    mat = db.query(models.Material).filter(models.Material.id_material == id_material).first()
    if not mat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Material con ID {id_material} no encontrado."
        )

    # Validar si tiene productos asociados
    prod_asociado = db.query(models.Producto).filter(models.Producto.id_material == id_material).first()
    if prod_asociado:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar el material porque está asociado a productos en el sistema."
        )

    db.delete(mat)
    db.commit()
    return
