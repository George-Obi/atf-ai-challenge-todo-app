from pydantic import BaseModel, EmailStr, Field, computed_field
from datetime import datetime
from zoneinfo import ZoneInfo
from datetime import datetime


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
    due_date: datetime|None = None

class TodoItemUpdate(BaseModel):
    text: str | None = Field(default=None, min_length=1)
    is_done: bool | None = None
    due_date: datetime|None = None


class TodoItemResponse(BaseModel):
    id: int
    text: str
    is_done: bool
    list_id: int
    due_date: datetime|None = None
    model_config = {'from_attributes': True}

    @computed_field # type: ignore[prop-decorator]
    @property
    def is_overdue(self) -> bool:
        return (self.due_date is not None and self.due_date < datetime.now(ZoneInfo('Africa/Lagos')) and not self.is_done)