from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List
from app.core.database import get_db
from app.core import security
from app import models, schemas

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])

@router.get("/", response_model=List[schemas.PedidoResponse])
def get_pedidos(
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Obtiene el listado de todos los pedidos."""
    return db.query(models.Pedido)\
             .options(joinedload(models.Pedido.detalles).joinedload(models.DetallePedido.producto))\
             .all()


@router.post("/", response_model=schemas.PedidoResponse, status_code=status.HTTP_201_CREATED)
def create_pedido(
    pedido_in: schemas.PedidoCreate,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(security.get_current_user)
):
    """Registra un nuevo pedido y crea automáticamente su orden de envío en estado 'Preparación'."""
    if not pedido_in.detalles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El pedido debe tener al menos un detalle de producto."
        )

    # 1. Crear el Pedido
    new_pedido = models.Pedido(
        estado="Pendiente",
        id_usuario=current_user.id_usuario
    )
    db.add(new_pedido)
    db.commit()
    db.refresh(new_pedido)

    # 2. Agregar los detalles
    for det in pedido_in.detalles:
        # Validar que exista el producto
        prod = db.query(models.Producto).filter(models.Producto.id_producto == det.id_producto).first()
        if not prod:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"El producto con ID {det.id_producto} no existe."
            )

        new_detail = models.DetallePedido(
            id_pedido=new_pedido.id_pedido,
            id_producto=det.id_producto,
            cantidad=det.cantidad,
            precio=det.precio
        )
        db.add(new_detail)

    # 3. Crear el envío asociado
    new_envio = models.Envio(
        estado="Preparación",
        id_pedido=new_pedido.id_pedido
    )
    db.add(new_envio)
    db.commit()

    return db.query(models.Pedido)\
             .options(joinedload(models.Pedido.detalles).joinedload(models.DetallePedido.producto))\
             .filter(models.Pedido.id_pedido == new_pedido.id_pedido).first()
