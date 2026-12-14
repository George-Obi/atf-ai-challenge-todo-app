from pydantic import BaseModel, EmailStr, Field
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length= 128)

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    model_config= {'from_attributes': True}

class UserLogin(BaseModel):
    email: EmailStr
    password:str

class Token(BaseModel):
    access_token: str
    token_type: str

class TodoListCreate(BaseModel):
    name: str= Field(min_length=1, max_length=100)

class TodoListUpdate(BaseModel):
    name: str= Field(min_length=1, max_length= 100)

class TodoListResponse(BaseModel):
    id: int
    name: str
    user_id: int

    model_config= {'from_attributes': True}


class TodoItemCreate(BaseModel):
    text: str = Field(min_length=1)


class TodoItemUpdate(BaseModel):
    text: str | None = Field(default=None, min_length=1)
    is_done: bool | None = None


class TodoItemResponse(BaseModel):
    id: int
    text: str
    is_done: bool
    list_id: int

    model_config = {'from_attributes': True}
