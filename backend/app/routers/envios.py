from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List
from app.core.database import get_db
from app.core import security
from app import models, schemas

router = APIRouter(prefix="/envios", tags=["Envíos"])

@router.get("/", response_model=List[schemas.EnvioResponse])
def get_envios(
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Obtiene el listado de envíos junto con los datos del pedido y cliente."""
    return db.query(models.Envio)\
             .options(joinedload(models.Envio.pedido).joinedload(models.Pedido.detalles).joinedload(models.DetallePedido.producto))\
             .all()


@router.put("/{id_envio}", response_model=schemas.EnvioResponse)
def update_envio_status(
    id_envio: int,
    envio_in: schemas.EnvioUpdate,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Actualiza el estado de un envío (ej. Preparación, Despachado, Entregado)."""
    envio = db.query(models.Envio).filter(models.Envio.id_envio == id_envio).first()
    if not envio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Envío con ID {id_envio} no encontrado."
        )

    envio.estado = envio_in.estado
    
    # Si se entrega el envío, podemos actualizar también el estado del pedido
    if envio_in.estado.lower() == "entregado":
        envio.pedido.estado = "Entregado"
        
    db.commit()
    db.refresh(envio)
    return envio
