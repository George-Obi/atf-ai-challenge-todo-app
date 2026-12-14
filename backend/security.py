import os
import jwt

from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv
from pwdlib import PasswordHash

password_hash= PasswordHash.recommended()
load_dotenv()
SECRET_KEY= os.getenv('SECRET_KEY')
ALGORITHM= 'HS256'
ACCESS_TOKEN_EXPIRE_MINUTES= 30

def hash_password(password: str):
    return password_hash.hash(password)

def verify_password(password:str, hashed_password: str):
    return password_hash.verify(password=password, hash=hashed_password)

def create_access_token(data:dict):
    to_encode= data.copy()
    expire= datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )
    to_encode.update({'exp':expire})
    encoded_jwt= jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

if not SECRET_KEY:
    raise ValueError('SECRET_KEY is missing from environment variable')


