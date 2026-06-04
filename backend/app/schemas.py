from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from decimal import Decimal

# =========================================================================
# SCHEMAS DE AUTENTICACIÓN
# =========================================================================

class UserLogin(BaseModel):
    correo: EmailStr
    contrasena: str


class UserRegister(BaseModel):
    primer_nombre: str = Field(..., max_length=50)
    segundo_nombre: Optional[str] = Field(None, max_length=50)
    correo: EmailStr
    telefono: Optional[str] = Field(None, max_length=20)
    contrasena: str = Field(..., min_length=6)
    id_rol: int = 4  # Por defecto Cliente


class UserResponse(BaseModel):
    id_usuario: int
    primer_nombre: str
    segundo_nombre: Optional[str]
    correo: EmailStr
    telefono: Optional[str]
    id_rol: int
    estado: bool
    fecha_creacion: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# =========================================================================
# SCHEMAS DE PROVEEDORES
# =========================================================================

class ProveedorCreate(BaseModel):
    nombre: str = Field(..., max_length=100)
    contacto: Optional[str] = Field(None, max_length=100)
    correo: Optional[EmailStr] = None
    telefono: Optional[str] = Field(None, max_length=20)


class ProveedorUpdate(BaseModel):
    nombre: Optional[str] = Field(None, max_length=100)
    contacto: Optional[str] = Field(None, max_length=100)
    correo: Optional[EmailStr] = None
    telefono: Optional[str] = Field(None, max_length=20)


class ProveedorResponse(BaseModel):
    id_proveedor: int
    nombre: str
    contacto: Optional[str]
    correo: Optional[str]
    telefono: Optional[str]

    class Config:
        from_attributes = True


# =========================================================================
# SCHEMAS DE MATERIALES
# =========================================================================

class MaterialCreate(BaseModel):
    nombre: str = Field(..., max_length=100)
    cantidad: int = Field(0, ge=0)
    id_tipo_material: int
    id_proveedor: int


class MaterialUpdate(BaseModel):
    nombre: Optional[str] = Field(None, max_length=100)
    cantidad: Optional[int] = Field(None, ge=0)
    id_tipo_material: Optional[int] = None
    id_proveedor: Optional[int] = None


class TipoMaterialResponse(BaseModel):
    id_tipo_material: int
    nombre: str

    class Config:
        from_attributes = True


class MaterialResponse(BaseModel):
    id_material: int
    nombre: str
    cantidad: int
    id_tipo_material: int
    id_proveedor: int
    tipo_material: Optional[TipoMaterialResponse] = None
    proveedor: Optional[ProveedorResponse] = None

    class Config:
        from_attributes = True


# =========================================================================
# SCHEMAS DE PRODUCTOS E INVENTARIO
# =========================================================================

class ProductoResponse(BaseModel):
    id_producto: int
    nombre: str
    descripcion: Optional[str]
    precio: Decimal

    class Config:
        from_attributes = True


class InventarioResponse(BaseModel):
    id_inventario: int
    cantidad: int
    fecha_actualizacion: datetime
    id_producto: int
    producto: ProductoResponse

    class Config:
        from_attributes = True


# =========================================================================
# SCHEMAS DE PEDIDOS Y ENVÍOS
# =========================================================================

class DetallePedidoCreate(BaseModel):
    id_producto: int
    cantidad: int = Field(..., gt=0)
    precio: Decimal = Field(..., ge=0)


class PedidoCreate(BaseModel):
    detalles: List[DetallePedidoCreate]


class DetallePedidoResponse(BaseModel):
    id_detalle_pedido: int
    precio: Decimal
    cantidad: int
    id_producto: int
    producto: ProductoResponse

    class Config:
        from_attributes = True


class PedidoResponse(BaseModel):
    id_pedido: int
    fecha: datetime
    estado: str
    id_usuario: int
    detalles: List[DetallePedidoResponse]

    class Config:
        from_attributes = True


class EnvioResponse(BaseModel):
    id_envio: int
    estado: str
    id_pedido: int
    pedido: PedidoResponse

    class Config:
        from_attributes = True


class EnvioUpdate(BaseModel):
    estado: str = Field(..., max_length=50)
