from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core import security
from app import models, schemas

router = APIRouter(prefix="/auth", tags=["Autenticación"])

@router.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_in: schemas.UserRegister, db: Session = Depends(get_db)):
    # Verificar si el correo ya existe
    existing_user = db.query(models.Usuario).filter(models.Usuario.correo == user_in.correo).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El correo electrónico ya está registrado en el sistema."
        )
    
    # Verificar que el rol sea válido
    rol = db.query(models.Role).filter(models.Role.id_rol == user_in.id_rol).first()
    if not rol:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"El rol con ID {user_in.id_rol} no existe en el sistema."
        )

    # Crear el usuario
    hashed_pass = security.get_password_hash(user_in.contrasena)
    new_user = models.Usuario(
        primer_nombre=user_in.primer_nombre,
        segundo_nombre=user_in.segundo_nombre,
        correo=user_in.correo,
        telefono=user_in.telefono,
        contrasena=hashed_pass,
        id_rol=user_in.id_rol,
        estado=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # Buscar usuario por correo (username en form_data)
    user = db.query(models.Usuario).filter(models.Usuario.correo == form_data.username).first()
    if not user or not security.verify_password(form_data.password, user.contrasena):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo o contraseña incorrectos.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.estado:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La cuenta de este usuario está desactivada."
        )

    # Crear el token de acceso
    access_token = security.create_access_token(data={"sub": user.correo})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


@router.get("/me", response_model=schemas.UserResponse)
def get_me(current_user: models.Usuario = Depends(security.get_current_user)):
    return current_user
