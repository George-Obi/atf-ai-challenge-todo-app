from fastapi import FastAPI
from auth import router as auth_router
from fastapi.middleware.cors import CORSMiddleware
from lists import router as lists_router
from items import router as items_router
app= FastAPI(
    title= 'Tickd To-Do API',
    description= 'Backend API for our ATF warm up project: Tickd',
    version= '1.0.0'
)
app.include_router(auth_router)
app.include_router(lists_router)
app.include_router(items_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000","http://localhost:5173","https://atf-todo.vercel.app"],
    allow_credentials=False, 
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get('/')
def home():
    return {'message':'Tickd To-Do API is running...'}
