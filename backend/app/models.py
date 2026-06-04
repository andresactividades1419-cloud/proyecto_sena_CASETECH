from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Numeric, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Role(Base):
    __tablename__ = "roles"

    id_rol = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), nullable=False, unique=True)

    usuarios = relationship("Usuario", back_populates="rol")


class Usuario(Base):
    __tablename__ = "usuarios"

    id_usuario = Column(Integer, primary_key=True, index=True)
    primer_nombre = Column(String(50), nullable=False)
    segundo_nombre = Column(String(50))
    correo = Column(String(100), nullable=False, unique=True, index=True)
    telefono = Column(String(20))
    contrasena = Column(String(255), nullable=False)
    id_rol = Column(Integer, ForeignKey("roles.id_rol"), nullable=False)
    estado = Column(Boolean, nullable=False, default=True)
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())

    rol = relationship("Role", back_populates="usuarios")
    pedidos = relationship("Pedido", back_populates="usuario")


class TipoMaterial(Base):
    __tablename__ = "tipo_material"

    id_tipo_material = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False, unique=True)

    materiales = relationship("Material", back_populates="tipo_material")


class Proveedor(Base):
    __tablename__ = "proveedores"

    id_proveedor = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    contacto = Column(String(100))
    correo = Column(String(100))
    telefono = Column(String(20))

    materiales = relationship("Material", back_populates="proveedor")


class Material(Base):
    __tablename__ = "materiales"

    id_material = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    cantidad = Column(Integer, nullable=False, default=0)
    id_tipo_material = Column(Integer, ForeignKey("tipo_material.id_tipo_material"), nullable=False)
    id_proveedor = Column(Integer, ForeignKey("proveedores.id_proveedor"), nullable=False)

    tipo_material = relationship("TipoMaterial", back_populates="materiales")
    proveedor = relationship("Proveedor", back_populates="materiales")
    productos = relationship("Producto", back_populates="material")


class Producto(Base):
    __tablename__ = "producto"

    id_producto = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    descripcion = Column(Text)
    precio = Column(Numeric(10, 2), nullable=False)
    id_material = Column(Integer, ForeignKey("materiales.id_material"), nullable=False)

    material = relationship("Material", back_populates="productos")
    inventario = relationship("Inventario", uselist=False, back_populates="producto")
    detalles_pedido = relationship("DetallePedido", back_populates="producto")


class Inventario(Base):
    __tablename__ = "inventario"

    id_inventario = Column(Integer, primary_key=True, index=True)
    cantidad = Column(Integer, nullable=False, default=0)
    fecha_actualizacion = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    id_producto = Column(Integer, ForeignKey("producto.id_producto"), nullable=False, unique=True)

    producto = relationship("Producto", back_populates="inventario")


class Pedido(Base):
    __tablename__ = "pedidos"

    id_pedido = Column(Integer, primary_key=True, index=True)
    fecha = Column(DateTime(timezone=True), server_default=func.now())
    estado = Column(String(50), nullable=False, default="Pendiente")
    id_usuario = Column(Integer, ForeignKey("usuarios.id_usuario"), nullable=False)

    usuario = relationship("Usuario", back_populates="pedidos")
    detalles = relationship("DetallePedido", back_populates="pedido")
    envio = relationship("Envio", uselist=False, back_populates="pedido")


class DetallePedido(Base):
    __tablename__ = "detalle_pedido"

    id_detalle_pedido = Column(Integer, primary_key=True, index=True)
    precio = Column(Numeric(10, 2), nullable=False)
    cantidad = Column(Integer, nullable=False)
    id_pedido = Column(Integer, ForeignKey("pedidos.id_pedido"), nullable=False)
    id_producto = Column(Integer, ForeignKey("producto.id_producto"), nullable=False)

    pedido = relationship("Pedido", back_populates="detalles")
    producto = relationship("Producto", back_populates="detalles_pedido")


class Envio(Base):
    __tablename__ = "envios"

    id_envio = Column(Integer, primary_key=True, index=True)
    estado = Column(String(50), nullable=False, default="Preparación")
    id_pedido = Column(Integer, ForeignKey("pedidos.id_pedido"), nullable=False, unique=True)

    pedido = relationship("Pedido", back_populates="envio")
