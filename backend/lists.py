from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import TodoList, User
from schemas import TodoListCreate, TodoListResponse, TodoListUpdate
from dependencies import get_current_user


router= APIRouter(prefix='/lists', tags=['Lists'])

@router.post('/', response_model=TodoListResponse, status_code=201)
def create_list(
    list_data: TodoListCreate,
    db: Session= Depends(get_db),
    current_user: User= Depends(get_current_user)
):
    new_list= TodoList(
        name=list_data.name,
        user_id= current_user.id
    )

    db.add(new_list)
    db.commit()
    db.refresh(new_list)

    return new_list


@router.get("/", response_model=list[TodoListResponse])
def get_lists(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    lists = db.query(TodoList).filter(
        TodoList.user_id == current_user.id
    ).all()

    return lists


@router.patch("/{list_id}", response_model=TodoListResponse)
def update_list(
    list_id: int,
    list_data: TodoListUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    todo_list = db.query(TodoList).filter(
        TodoList.id == list_id,
        TodoList.user_id == current_user.id
    ).first()

    if todo_list is None:
        raise HTTPException(
            status_code=404,
            detail="List not found"
        )

    todo_list.name = list_data.name

    db.commit()
    db.refresh(todo_list)

    return todo_list


@router.delete("/{list_id}", status_code=204)
def delete_list(
    list_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    todo_list = db.query(TodoList).filter(
        TodoList.id == list_id,
        TodoList.user_id == current_user.id
    ).first()

    if todo_list is None:
        raise HTTPException(
            status_code=404,
            detail="List not found"
        )

    db.delete(todo_list)
    db.commit()

    return None
