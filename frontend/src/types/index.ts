export interface User {
  id_usuario: number;
  primer_nombre: string;
  segundo_nombre?: string;
  correo: string;
  telefono?: string;
  id_rol: number;
  estado: boolean;
  fecha_creacion: string;
}

export interface Proveedor {
  id_proveedor: number;
  nombre: string;
  contacto?: string;
  correo?: string;
  telefono?: string;
}

export interface TipoMaterial {
  id_tipo_material: number;
  nombre: string;
}

export interface Material {
  id_material: number;
  nombre: string;
  cantidad: number;
  id_tipo_material: number;
  id_proveedor: number;
  tipo_material?: TipoMaterial;
  proveedor?: Proveedor;
}

export interface Producto {
  id_producto: number;
  nombre: string;
  descripcion?: string;
  precio: number;
}

export interface DetallePedido {
  id_detalle_pedido: number;
  precio: number;
  cantidad: number;
  id_producto: number;
  producto: Producto;
}

export interface Pedido {
  id_pedido: number;
  fecha: string;
  estado: string;
  id_usuario: number;
  detalles: DetallePedido[];
}

export interface Envio {
  id_envio: number;
  estado: string;
  id_pedido: number;
  pedido: Pedido;
}

export interface DashboardStats {
  total_proveedores: number;
  total_materiales: number;
  total_pedidos: number;
  materiales_bajo_stock: {
    id_material: number;
    nombre: string;
    cantidad: number;
    proveedor: string;
  }[];
}
