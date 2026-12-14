from fastapi import FastAPI
from auth import router as auth_router

app= FastAPI(
    title= 'ATF To-Do API',
    description= 'Backend API for our ATF warm up project: The Visionaries',
    version= '1.0.0'
)
app.include_router(auth_router)

@app.get('/')
def home():
    return {'message':'ATF To-Do API is running...'}
