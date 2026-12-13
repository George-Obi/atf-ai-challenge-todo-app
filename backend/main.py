from fastapi import FastAPI

app= FastAPI(
    title= 'ATF To-Do API',
    description= 'Backend API for our ATF warm up project: The Visionaries',
    version= '1.0.0'
)


@app.get('/')
def home():
    return {'message':'ATF To-Do API is running...'}
