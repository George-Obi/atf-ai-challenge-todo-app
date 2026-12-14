from fastapi import FastAPI
from auth import router as auth_router
from fastapi.middleware.cors import CORSMiddleware

app= FastAPI(
    title= 'ATF To-Do API',
    description= 'Backend API for our ATF warm up project: The Visionaries',
    version= '1.0.0'
)
app.include_router(auth_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000","http://localhost:5173","http://samson-app.vercel.app"],
    
    allow_methods=["*"],
    allow_headers=["*"]
)
@app.get('/')
def home():
    return {'message':'ATF To-Do API is running...'}
