from sqlalchemy import String, Text, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__='users'

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str]= mapped_column(String(255), unique=True,
    index=True, nullable=False          
                                      )
    password_hash: Mapped[str]= mapped_column(
        String(255),  nullable=False
    )
    lists: Mapped[list['TodoList']]= relationship(back_populates='owner', cascade= 'all, delete-orphan')

class TodoList(Base):
    __tablename__= 'todo_lists'

    id: Mapped[int]= mapped_column(primary_key=True)
    name: Mapped[str]= mapped_column(String(100), nullable=False)

    user_id: Mapped[int]= mapped_column(ForeignKey('users.id', ondelete= 'CASCADE'),nullable=False)

    owner: Mapped['User']= relationship(back_populates= 'lists')
    items: Mapped[list['TodoItem']]= relationship(back_populates='todo_list', cascade= 'all, delete-orphan')

class TodoItem(Base):
    __tablename__= 'todo_items'

    id: Mapped[int]= mapped_column(primary_key= True)
    text: Mapped[str]= mapped_column(Text, nullable=False)
    is_done: Mapped[bool]= mapped_column(Boolean, default= False, nullable=False)
    list_id: Mapped[int]= mapped_column(ForeignKey('todo_lists.id', ondelete= 'CASCADE'), nullable=False)
    todo_list: Mapped['TodoList']= relationship(back_populates='items')
    due_date: Mapped[datetime|None] = mapped_column(DateTime(timezone=True), nullable=True)