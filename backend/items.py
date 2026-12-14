
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import TodoItem, TodoList, User
from schemas import TodoItemCreate, TodoItemUpdate, TodoItemResponse
from dependencies import get_current_user

router = APIRouter(tags=["Items"])


# Create an item inside a list
@router.post("/lists/{list_id}/items", response_model=TodoItemResponse, status_code=201)
def create_item(
    list_id: int,
    item_data: TodoItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    todo_list = db.query(TodoList).filter(
        TodoList.id == list_id,
        TodoList.user_id == current_user.id
    ).first()

    if todo_list is None:
        raise HTTPException(status_code=404, detail="List not found")

    new_item = TodoItem(
        text=item_data.text,
        list_id=todo_list.id
    )

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return new_item


# Get all items in a list
@router.get("/lists/{list_id}/items", response_model=list[TodoItemResponse])
def get_items(
    list_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    todo_list = db.query(TodoList).filter(
        TodoList.id == list_id,
        TodoList.user_id == current_user.id
    ).first()

    if todo_list is None:
        raise HTTPException(status_code=404, detail="List not found")

    return todo_list.items


# Update an item
@router.patch("/items/{item_id}", response_model=TodoItemResponse)
def update_item(
    item_id: int,
    item_data: TodoItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(TodoItem).join(TodoList).filter(
        TodoItem.id == item_id,
        TodoList.user_id == current_user.id
    ).first()

    if item is None:
        raise HTTPException(status_code=404, detail="Item not found")

    if item_data.text is not None:
        item.text = item_data.text

    if item_data.is_done is not None:
        item.is_done = item_data.is_done

    db.commit()
    db.refresh(item)

    return item


# Delete an item
@router.delete("/items/{item_id}", status_code=204)
def delete_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(TodoItem).join(TodoList).filter(
        TodoItem.id == item_id,
        TodoList.user_id == current_user.id
    ).first()

    if item is None:
        raise HTTPException(status_code=404, detail="Item not found")

    db.delete(item)
    db.commit()

    return None
