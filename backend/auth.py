from dependencies import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User
from schemas import UserCreate, UserResponse, UserLogin, Token
from security import hash_password, SECRET_KEY, ALGORITHM, verify_password, create_access_token

router = APIRouter(prefix='/auth', tags=['Authentication'])
@router.post('/register', response_model= UserResponse,
             status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserCreate, db: Session= Depends(get_db)):
    email= user_data.email.lower()
    existing_user= db.query(User).filter(User.email==email).first()

    if existing_user:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Email already registered')

    new_user= User(
        email= email,
        password_hash=hash_password(user_data.password)
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


@router.post('/login', response_model=Token)
def login_user(user_data:UserLogin, db:Session= Depends(get_db)):
    user= db.query(User).filter(User.email==user_data.email.lower()).first()

    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(status_code= status.HTTP_401_UNAUTHORIZED, detail='Invalid email or password', headers={'WWW-Authenticate':'Bearer'})

    access_token= create_access_token(data={'sub':str(user.id)})
    return {'access_token':access_token, 'token_type':'bearer'}

@router.get('/me', response_model=UserResponse)
def read_current_user(current_user: User= Depends(get_current_user)):
    return current_user

